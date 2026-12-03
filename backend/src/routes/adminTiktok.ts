import { FastifyInstance } from 'fastify';
import path from 'path';
import { fileURLToPath } from 'url';
import { mkdir, writeFile, unlink } from 'fs/promises';
import { randomUUID } from 'crypto';
import { prisma } from '../utils/prisma.js';
import { authMiddleware, adminMiddleware } from '../middleware/auth.js';
import { z } from 'zod';
import { resolvePackForUser, approveTikTokCommission, creditPackReferral, getPackBaseCreators } from '../utils/tiktok.js';
import { sendWebPush } from '../utils/onesignal.js';

interface JWTPayload { sub: string; email: string; role: string; type?: string; }

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Resuelve la ruta local de un archivo servido desde /uploads/ (para borrarlo del disco).
const uploadsRoot = path.join(__dirname, '..', '..', 'uploads');
function localUploadPath(url: string | null | undefined): string | null {
  if (!url || typeof url !== 'string') return null;
  const idx = url.indexOf('/uploads/');
  if (idx === -1) return null;
  const rel = url.slice(idx + '/uploads/'.length);
  const full = path.normalize(path.join(uploadsRoot, rel));
  if (!full.startsWith(uploadsRoot)) return null;
  return full;
}

async function removeUploadedFile(url: string | null | undefined) {
  const p = localUploadPath(url);
  if (!p) return;
  try { await unlink(p); } catch { /* ya no existe */ }
}

const fmtUSD = (n: number) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD' });

async function getAutoApprove(): Promise<boolean> {
  const row = await prisma.adminSetting.findUnique({ where: { key: 'TIKTOK_AUTO_APPROVE' } });
  if (row) {
    try { return JSON.parse(row.value as any) !== false; } catch { /* ignore */ }
  }
  return false;
}

export async function adminTiktokRoutes(app: FastifyInstance) {
  // ─── Listado de usuarios con paginación (30 por página) y búsqueda ───
  app.get('/users', { preHandler: [authMiddleware, adminMiddleware] }, async (request) => {
    const query = request.query as { search?: string; page?: string };
    const search = query.search?.trim() || '';
    const page = Math.max(1, parseInt(query.page || '1', 10) || 1);
    const take = 30;

    const where = search
      ? { OR: [
          { email: { contains: search, mode: 'insensitive' as const } },
          { username: { contains: search, mode: 'insensitive' as const } },
          { firstName: { contains: search, mode: 'insensitive' as const } },
          { lastName: { contains: search, mode: 'insensitive' as const } },
        ] }
      : {};

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * take,
        take,
        select: {
          id: true, email: true, username: true, firstName: true, lastName: true, country: true,
          membershipStatus: true, membershipExpiresAt: true,
          tiktokCampaign: { select: { id: true, packType: true, baseCreators: true, extraCreators: true, creatorRate: true, isActive: true, _count: { select: { creators: true } } } },
        },
      }),
      prisma.user.count({ where }),
    ]);

    return { users, total, page, totalPages: Math.ceil(total / take), perPage: take };
  });

  // ─── Detalle de campaña de un usuario (o crear si no existe) ───
  app.get('/campaigns/:userId', { preHandler: [authMiddleware, adminMiddleware] }, async (request, reply) => {
    const { userId } = request.params as { userId: string };
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return reply.code(404).send({ error: 'Usuario no encontrado' });

    let campaign = await prisma.tikTokShopCampaign.findUnique({ where: { userId } });
    const maxCreators = campaign ? campaign.baseCreators + campaign.extraCreators : 0;

    const products = await prisma.tikTokProduct.findMany({ where: { isActive: true }, orderBy: { name: 'asc' } });

    const creators = campaign
      ? await prisma.tikTokCreator.findMany({ where: { campaignId: campaign.id }, orderBy: { createdAt: 'asc' } })
      : [];

    const sales = campaign
      ? await prisma.tikTokSale.findMany({
          where: { campaignId: campaign.id },
          orderBy: { saleDate: 'desc' },
          include: { product: true, creator: true, commissions: { include: { user: { select: { firstName: true, lastName: true, username: true } } } } },
        })
      : [];

    const pendingCommissions = campaign
      ? await prisma.tikTokCommission.findMany({
          where: { sale: { campaignId: campaign.id }, status: 'PENDING' },
          orderBy: { createdAt: 'desc' },
          include: {
            sale: { include: { product: true, creator: true, campaign: { include: { user: { select: { firstName: true, lastName: true, username: true } } } } } },
            user: { select: { firstName: true, lastName: true, username: true, membershipStatus: true, membershipExpiresAt: true } },
          },
        })
      : [];

    return { user, campaign, maxCreators, creators, sales, pendingCommissions, products };
  });

  // ─── Plan visual de productos del usuario (el admin puede verlo y editarlo) ───
  // Solo visual: no afecta ventas, comisiones ni creadores.
  app.put('/campaigns/:userId/product-plan', { preHandler: [authMiddleware, adminMiddleware] }, async (request, reply) => {
    const { userId } = request.params as { userId: string };
    const campaign = await prisma.tikTokShopCampaign.findUnique({ where: { userId } });
    if (!campaign) return reply.code(400).send({ error: 'Este usuario no tiene campaña' });

    const { productIds } = z.object({ productIds: z.array(z.string()).max(100) }).parse(request.body);
    const active = await prisma.tikTokProduct.findMany({ where: { isActive: true }, select: { id: true } });
    const valid = new Set(active.map(p => p.id));
    const clean = productIds.filter(id => valid.has(id));

    const updated = await prisma.tikTokShopCampaign.update({
      where: { id: campaign.id },
      data: { productSlots: clean },
    });
    return { productSlots: updated.productSlots ?? [] };
  });

  // ─── Activar campaña (manual por admin) ───
  app.post('/campaigns/:userId/activate', { preHandler: [authMiddleware, adminMiddleware] }, async (request, reply) => {
    const { userId } = request.params as { userId: string };
    const existing = await prisma.tikTokShopCampaign.findUnique({ where: { userId } });
    if (existing) return reply.code(400).send({ error: 'Ya existe una campaña' });

    const { packType, baseCreators } = await resolvePackForUser(userId);
    const campaign = await prisma.tikTokShopCampaign.create({ data: { userId, packType, baseCreators } });

    // Si el usuario no pagó membresía real, el admin al activar el pack genera
    // las comisiones de referido (25% L1 / 5% L2) para su red.
    const adminUser = (request as any).user as JWTPayload;
    const referral = await creditPackReferral(userId, packType, adminUser.sub).catch((err: any) => {
      request.log.warn({ err }, 'No se pudo generar comisión de referido por pack');
      return { level1: 0, level2: 0 };
    });

    return { campaign, referral };
  });

  // ─── Ajustar pack del usuario manualmente (admin) ───
  const updatePackSchema = z.object({
    packType: z.number().int().positive().optional(),
    baseCreators: z.number().int().min(0).max(100).optional(),
    extraCreators: z.number().int().min(0).max(100).optional(),
    creatorRate: z.number().min(0).max(100).optional(),
  });

  app.put('/campaigns/:userId/pack', { preHandler: [authMiddleware, adminMiddleware] }, async (request, reply) => {
    const { userId } = request.params as { userId: string };
    const body = updatePackSchema.parse(request.body);

    let campaign = await prisma.tikTokShopCampaign.findUnique({ where: { userId } });
    const wasNewCampaign = !campaign;
    if (!campaign) {
      const { packType, baseCreators } = await resolvePackForUser(userId);
      campaign = await prisma.tikTokShopCampaign.create({ data: { userId, packType, baseCreators } });
    }

    // Al elegir packType 500/1000 se sincroniza baseCreators con la regla por defecto,
    // salvo que el admin indique un baseCreators explícito (caso excepción).
    let base = body.baseCreators;
    if (base === undefined && body.packType !== undefined) {
      const { base500, base1000 } = await getPackBaseCreators();
      base = body.packType >= 1000 ? base1000 : base500;
    }

    const packChanged = body.packType !== undefined && body.packType !== campaign.packType;

    const updated = await prisma.tikTokShopCampaign.update({
      where: { id: campaign.id },
      data: {
        ...(body.packType !== undefined ? { packType: body.packType } : {}),
        ...(base !== undefined ? { baseCreators: base } : {}),
        ...(body.extraCreators !== undefined ? { extraCreators: body.extraCreators } : {}),
        ...(body.creatorRate !== undefined ? { creatorRate: body.creatorRate } : {}),
      },
    });

    // Genera comisión de referido cuando el admin asigna el pack por primera vez
    // o lo sube de nivel (500->1000) a un usuario sin membresía real pagada.
    // creditPackReferral ya evita duplicar si existe un pago MEMBERSHIP aprobado.
    let referral: any = { level1: 0, level2: 0 };
    if ((wasNewCampaign || packChanged) && body.packType !== undefined) {
      const adminUser = (request as any).user as JWTPayload;
      referral = await creditPackReferral(userId, body.packType, adminUser.sub).catch((err: any) => {
        request.log.warn({ err }, 'No se pudo generar comisión de referido por pack');
        return { level1: 0, level2: 0 };
      });
    }

    // Si se redujo el límite y hay más creadores asignados, se avisa al admin en la respuesta.
    const assigned = await prisma.tikTokCreator.count({ where: { campaignId: campaign.id } });
    const max = updated.baseCreators + updated.extraCreators;

    return { campaign: updated, assigned, maxCreators: max, overLimit: assigned > max, referral };
  });

  // ─── Asignar creador a la campaña ───
  const createCreatorSchema = z.object({
    name: z.string().min(1, 'El nombre del creador es obligatorio').max(255),
    tiktokUrl: z.string().max(500).optional().nullable(),
    creatorRate: z.number().min(0).max(100).optional(),
    status: z.enum(['PENDIENTE', 'ACEPTADO', 'ACTIVO']).default('PENDIENTE'),
  });

  app.post('/campaigns/:userId/creators', { preHandler: [authMiddleware, adminMiddleware] }, async (request, reply) => {
    const { userId } = request.params as { userId: string };
    const body = createCreatorSchema.parse(request.body);

    let campaign = await prisma.tikTokShopCampaign.findUnique({ where: { userId } });
    if (!campaign) {
      const { packType, baseCreators } = await resolvePackForUser(userId);
      campaign = await prisma.tikTokShopCampaign.create({ data: { userId, packType, baseCreators } });
    }

    const creator = await prisma.tikTokCreator.create({
      data: { campaignId: campaign.id, name: body.name.trim(), tiktokUrl: body.tiktokUrl?.trim() || null, creatorRate: body.creatorRate ?? 0, status: body.status },
    });

    // Avisa al alumno por push de que le asignaron un creador.
    try {
      const alumno = await prisma.user.findUnique({ where: { id: userId }, select: { pushEnabled: true, pushCommissions: true } });
      if (alumno?.pushEnabled && alumno.pushCommissions) {
        await sendWebPush({
          externalUserIds: [userId],
          title: 'Nuevo creador asignado 🎬',
          message: `Te asignaron al creador de contenido ${body.name}. Revisa tu panel de TikTok Shop.`,
          url: '/tiktok-shop',
        });
      }
      await prisma.notification.create({
        data: { userId, title: 'Nuevo creador asignado', message: `Te asignaron al creador de contenido ${body.name}.` },
      });
    } catch { /* no romper */ }

    return { creator };
  });

  // ─── Editar creador (nombre, link, estatus) ───
  const updateCreatorSchema = z.object({
    name: z.string().min(1).max(255).optional(),
    tiktokUrl: z.string().max(500).optional().nullable(),
    creatorRate: z.number().min(0).max(100).optional(),
    status: z.enum(['PENDIENTE', 'ACEPTADO', 'ACTIVO']).optional(),
  });

  app.put('/creators/:id', { preHandler: [authMiddleware, adminMiddleware] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const body = updateCreatorSchema.parse(request.body);
    const existing = await prisma.tikTokCreator.findUnique({ where: { id } });
    if (!existing) return reply.code(404).send({ error: 'Creador no encontrado' });

    const creator = await prisma.tikTokCreator.update({
      where: { id },
      data: {
        ...(body.name !== undefined ? { name: body.name.trim() } : {}),
        ...(body.tiktokUrl !== undefined ? { tiktokUrl: body.tiktokUrl?.trim() || null } : {}),
        ...(body.creatorRate !== undefined ? { creatorRate: body.creatorRate } : {}),
        ...(body.status !== undefined ? { status: body.status } : {}),
      },
    });
    return { creator };
  });

  // ─── Eliminar creador ───
  app.delete('/creators/:id', { preHandler: [authMiddleware, adminMiddleware] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const existing = await prisma.tikTokCreator.findUnique({ where: { id } });
    if (!existing) return reply.code(404).send({ error: 'Creador no encontrado' });
    await prisma.tikTokCreator.delete({ where: { id } });
    return { success: true };
  });

  // ─── Base de TikTokers (importada del seed) ───
  app.get('/creator-pool', { preHandler: [authMiddleware, adminMiddleware] }, async (request) => {
    const q = request.query as any;
    const page = Math.max(1, parseInt(q.page || '1', 10) || 1);
    const take = 20;
    const search = (q.search || '').trim();
    const where: any = {};
    if (search) {
      where.OR = [
        { username: { contains: search, mode: 'insensitive' } },
        { name: { contains: search, mode: 'insensitive' } },
        { bio: { contains: search, mode: 'insensitive' } },
      ];
    }
    if (q.hasShop === '1' || q.hasShop === 'true') where.hasShop = true;
    if (q.verified === '1' || q.verified === 'true') where.verified = true;
    if (q.minFollowers) where.followers = { gte: parseInt(q.minFollowers, 10) || 0 };
    const orderBy = q.sort === 'likes' ? { likes: 'desc' as const }
      : q.sort === 'gmv7d' ? { gmv7d: 'desc' as const }
      : q.sort === 'gmvTotal' ? { gmvTotal: 'desc' as const }
      : { followers: 'desc' as const };
    const [items, total] = await Promise.all([
      prisma.tikTokCreatorPool.findMany({ where, orderBy, skip: (page - 1) * take, take }),
      prisma.tikTokCreatorPool.count({ where }),
    ]);
    return { items, total, page, totalPages: Math.ceil(total / take) };
  });

  app.post('/campaigns/:userId/creators/from-pool', { preHandler: [authMiddleware, adminMiddleware] }, async (request, reply) => {
    const { userId } = request.params as { userId: string };
    const { poolId } = (request.body as { poolId?: string }) || {};
    const pool = await prisma.tikTokCreatorPool.findUnique({ where: { id: poolId || '' } });
    if (!pool) return reply.code(404).send({ error: 'Creador no encontrado en la base' });

    // No permitir asignar el mismo creador a más de un usuario.
    const existing = await prisma.tikTokCreator.findFirst({
      where: { tiktokUrl: pool.profileUrl },
      include: { campaign: { include: { user: { select: { id: true, firstName: true, lastName: true, username: true } } } } },
    });
    if (existing) {
      if (existing.campaign.userId === userId) {
        return reply.code(409).send({ error: 'Este creador ya está asignado a este usuario.' });
      }
      const u = existing.campaign.user;
      const name = `${u.firstName || ''} ${u.lastName || ''}`.trim() || u.username;
      return reply.code(409).send({ error: `Este creador ya está asignado a otro usuario: ${name} (@${u.username}).` });
    }

    let campaign = await prisma.tikTokShopCampaign.findUnique({ where: { userId } });
    if (!campaign) {
      const { packType, baseCreators } = await resolvePackForUser(userId);
      campaign = await prisma.tikTokShopCampaign.create({ data: { userId, packType, baseCreators } });
    }

    const creator = await prisma.tikTokCreator.create({
      data: { campaignId: campaign.id, name: pool.name || pool.username, tiktokUrl: pool.profileUrl, creatorRate: pool.creatorRate || 0, status: 'PENDIENTE' },
    });
    return { creator };
  });

  // ─── Catálogo de productos ───
  const productSchema = z.object({
    name: z.string().min(1, 'El nombre es obligatorio').max(255),
    price: z.number().positive(),
    commissionRate: z.number().min(0).max(100).default(25),
    sponsorRate: z.number().min(0).max(100).default(5),
    imageUrl: z.string().max(500).optional().nullable(),
    categoryId: z.string().optional().nullable(),
  });

  app.get('/products', { preHandler: [authMiddleware, adminMiddleware] }, async () => {
    const products = await prisma.tikTokProduct.findMany({
      orderBy: { name: 'asc' },
      include: {
        category: true,
        media: { orderBy: [{ order: 'asc' }, { createdAt: 'asc' }] },
      },
    });
    return { products };
  });

  // Subir imagen de un producto. La imagen llega YA optimizada desde el navegador. Máx 5MB.
  app.post('/products/upload-image', { preHandler: [authMiddleware, adminMiddleware] }, async (request, reply) => {
    let data: any;
    try { data = await request.file(); } catch { return reply.code(400).send({ error: 'Archivo no válido' }); }
    if (!data) return reply.code(400).send({ error: 'Debes enviar una imagen' });
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(data.mimetype)) return reply.code(400).send({ error: 'Formato no permitido. Usa JPG, PNG o WEBP' });
    const extMap: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
    const filename = `product-${randomUUID()}.${extMap[data.mimetype] || 'jpg'}`;
    const buffer = await data.toBuffer();
    if (buffer.length > 5 * 1024 * 1024) return reply.code(400).send({ error: 'La imagen no puede superar los 5MB' });
    const uploadsDir = path.join(__dirname, '..', '..', 'uploads', 'products');
    await mkdir(uploadsDir, { recursive: true });
    await writeFile(path.join(uploadsDir, filename), buffer);
    // URL absoluta respetando el proxy (https) para evitar mixed-content; fallback a relativas.
    const proto = (request.headers['x-forwarded-proto'] as string) || request.protocol || 'https';
    const host = (request.headers['x-forwarded-host'] as string) || request.headers.host;
    const baseUrl = process.env.BACKEND_URL || (host ? `${proto}://${host}` : '');
    return { url: `${baseUrl}/uploads/products/${filename}` };
  });

  app.post('/products', { preHandler: [authMiddleware, adminMiddleware] }, async (request) => {
    const body = productSchema.parse(request.body);
    const product = await prisma.tikTokProduct.create({ data: body });
    return { product };
  });

  app.put('/products/:id', { preHandler: [authMiddleware, adminMiddleware] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const body = productSchema.partial().parse(request.body);
    const existing = await prisma.tikTokProduct.findUnique({ where: { id } });
    if (!existing) return reply.code(404).send({ error: 'Producto no encontrado' });
    const product = await prisma.tikTokProduct.update({ where: { id }, data: body });
    return { product };
  });

  app.delete('/products/:id', { preHandler: [authMiddleware, adminMiddleware] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const sales = await prisma.tikTokSale.count({ where: { productId: id } });
    if (sales > 0) return reply.code(400).send({ error: 'No se puede eliminar un producto con ventas registradas' });
    // Borra también los archivos del producto (imagen principal y material).
    const product = await prisma.tikTokProduct.findUnique({ where: { id }, include: { media: true } });
    if (product) {
      await removeUploadedFile(product.imageUrl);
      for (const m of product.media) await removeUploadedFile(m.url);
    }
    await prisma.tikTokProduct.delete({ where: { id } });
    return { success: true };
  });

  // ─── Categorías de producto (organizan el material) ───
  const categorySchema = z.object({
    name: z.string().min(1, 'El nombre es obligatorio').max(120),
    order: z.number().int().min(0).optional(),
  });

  app.get('/media-categories', { preHandler: [authMiddleware, adminMiddleware] }, async () => {
    const categories = await prisma.productCategory.findMany({ orderBy: [{ order: 'asc' }, { name: 'asc' }] });
    return { categories };
  });

  app.post('/media-categories', { preHandler: [authMiddleware, adminMiddleware] }, async (request) => {
    const body = categorySchema.parse(request.body);
    const category = await prisma.productCategory.create({ data: { name: body.name, order: body.order ?? 0 } });
    return { category };
  });

  app.put('/media-categories/:id', { preHandler: [authMiddleware, adminMiddleware] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const body = categorySchema.partial().parse(request.body);
    const existing = await prisma.productCategory.findUnique({ where: { id } });
    if (!existing) return reply.code(404).send({ error: 'Categoría no encontrada' });
    const category = await prisma.productCategory.update({ where: { id }, data: body });
    return { category };
  });

  app.delete('/media-categories/:id', { preHandler: [authMiddleware, adminMiddleware] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const existing = await prisma.productCategory.findUnique({ where: { id } });
    if (!existing) return reply.code(404).send({ error: 'Categoría no encontrada' });
    await prisma.productCategory.delete({ where: { id } });
    return { success: true };
  });

  // ─── Material por producto: imágenes y videos (hasta 200MB) ───
  app.post('/products/:id/media', { preHandler: [authMiddleware, adminMiddleware] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const product = await prisma.tikTokProduct.findUnique({ where: { id } });
    if (!product) return reply.code(404).send({ error: 'Producto no encontrado' });

    let data: any;
    try {
      data = await (request as any).file({ limits: { fileSize: 200 * 1024 * 1024 } });
    } catch {
      return reply.code(400).send({ error: 'Archivo no válido o demasiado grande (máx 200MB)' });
    }
    if (!data) return reply.code(400).send({ error: 'Debes enviar un archivo' });

    const imageMimes: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' };
    const videoMimes: Record<string, string> = { 'video/mp4': 'mp4', 'video/webm': 'webm', 'video/quicktime': 'mov' };
    let type: 'IMAGE' | 'VIDEO';
    let ext: string;
    if (imageMimes[data.mimetype]) { type = 'IMAGE'; ext = imageMimes[data.mimetype]; }
    else if (videoMimes[data.mimetype]) { type = 'VIDEO'; ext = videoMimes[data.mimetype]; }
    else return reply.code(400).send({ error: 'Formato no permitido. Imágenes JPG/PNG/WEBP/GIF o videos MP4/WEBM/MOV' });

    const filename = `${type.toLowerCase()}-${randomUUID()}.${ext}`;
    const dir = path.join(__dirname, '..', '..', 'uploads', 'media', product.id);
    await mkdir(dir, { recursive: true });
    const buffer = await data.toBuffer();
    if (data.file?.truncated) return reply.code(400).send({ error: 'El archivo supera el límite de 200MB' });
    await writeFile(path.join(dir, filename), buffer);

    const count = await prisma.productMedia.count({ where: { productId: product.id } });
    const proto = (request.headers['x-forwarded-proto'] as string) || request.protocol || 'https';
    const host = (request.headers['x-forwarded-host'] as string) || request.headers.host;
    const base = process.env.BACKEND_URL || (host ? `${proto}://${host}` : '');
    const media = await prisma.productMedia.create({
      data: { productId: product.id, type, url: `${base}/uploads/media/${product.id}/${filename}`, order: count },
    });
    return { media };
  });

  app.put('/media/:id', { preHandler: [authMiddleware, adminMiddleware] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const body = z.object({ title: z.string().max(200).optional().nullable(), order: z.number().int().min(0).optional() }).parse(request.body);
    const existing = await prisma.productMedia.findUnique({ where: { id } });
    if (!existing) return reply.code(404).send({ error: 'Archivo no encontrado' });
    const media = await prisma.productMedia.update({ where: { id }, data: body });
    return { media };
  });

  app.delete('/media/:id', { preHandler: [authMiddleware, adminMiddleware] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const existing = await prisma.productMedia.findUnique({ where: { id } });
    if (!existing) return reply.code(404).send({ error: 'Archivo no encontrado' });
    await prisma.productMedia.delete({ where: { id } });
    await removeUploadedFile(existing.url);
    return { success: true };
  });

  // ─── Videos personalizados (solicitudes de usuarios) ───
  app.get('/custom-videos', { preHandler: [authMiddleware, adminMiddleware] }, async () => {
    const requests = await prisma.customVideoRequest.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, firstName: true, lastName: true, username: true, country: true } },
        items: { orderBy: { order: 'asc' }, include: { product: { select: { id: true, name: true, imageUrl: true } } } },
      },
    });
    return { requests };
  });

  app.post('/custom-videos/:id/receive', { preHandler: [authMiddleware, adminMiddleware] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const req = await prisma.customVideoRequest.findUnique({ where: { id } });
    if (!req) return reply.code(404).send({ error: 'Solicitud no encontrada' });
    if (req.locked) return reply.code(400).send({ error: 'Ya estaba recibida' });
    const updated = await prisma.customVideoRequest.update({ where: { id }, data: { locked: true, status: 'EN_PROCESO' } });
    try {
      await prisma.notification.create({ data: { userId: req.userId, title: 'Video personalizado recibido', message: 'Recibimos tu solicitud. Estamos trabajando en tu video personalizado.' } });
      const u = await prisma.user.findUnique({ where: { id: req.userId }, select: { pushEnabled: true, pushCommissions: true } });
      if (u?.pushEnabled && u.pushCommissions) {
        await sendWebPush({ externalUserIds: [req.userId], title: 'Video personalizado recibido', message: 'Estamos trabajando en tu video personalizado.', url: '/videos' });
      }
    } catch { /* no romper */ }
    return { request: updated };
  });

  app.post('/custom-videos/items/:itemId/video', { preHandler: [authMiddleware, adminMiddleware] }, async (request, reply) => {
    const { itemId } = request.params as { itemId: string };
    const item = await prisma.customVideoRequestItem.findUnique({ where: { id: itemId }, include: { request: true, product: { select: { name: true } } } });
    if (!item) return reply.code(404).send({ error: 'Item no encontrado' });

    let data: any;
    try { data = await (request as any).file({ limits: { fileSize: 200 * 1024 * 1024 } }); } catch { return reply.code(400).send({ error: 'Archivo no válido o demasiado grande (máx 200MB)' }); }
    if (!data) return reply.code(400).send({ error: 'Debes enviar un video' });
    const allowed: Record<string, string> = { 'video/mp4': 'mp4', 'video/webm': 'webm', 'video/quicktime': 'mov' };
    const ext = allowed[data.mimetype];
    if (!ext) return reply.code(400).send({ error: 'Formato no permitido. Usa MP4, WEBM o MOV' });

    const filename = `video-${randomUUID()}.${ext}`;
    const dir = path.join(__dirname, '..', '..', 'uploads', 'custom-videos', item.request.userId);
    await mkdir(dir, { recursive: true });
    const buffer = await data.toBuffer();
    if (data.file?.truncated) return reply.code(400).send({ error: 'El video supera los 200MB' });
    await writeFile(path.join(dir, filename), buffer);

    const proto = (request.headers['x-forwarded-proto'] as string) || request.protocol || 'https';
    const host = (request.headers['x-forwarded-host'] as string) || request.headers.host;
    const base = process.env.BACKEND_URL || (host ? `${proto}://${host}` : '');
    const videoUrl = `${base}/uploads/custom-videos/${item.request.userId}/${filename}`;
    if (item.videoUrl) await removeUploadedFile(item.videoUrl);
    const updated = await prisma.customVideoRequestItem.update({ where: { id: itemId }, data: { videoUrl } });

    // El video queda disponible para el usuario de inmediato (bloquea la solicitud y avisa).
    const all = await prisma.customVideoRequestItem.findMany({ where: { requestId: item.requestId } });
    const allDelivered = all.length > 0 && all.every(i => i.videoUrl);
    await prisma.customVideoRequest.update({
      where: { id: item.requestId },
      data: { locked: true, status: allDelivered ? 'ENTREGADO' : 'EN_PROCESO' },
    });
    try {
      await prisma.notification.create({
        data: {
          userId: item.request.userId,
          title: '🎬 Tu video personalizado está listo',
          message: `${item.product?.name ? item.product.name + ': ' : ''}ya puedes ver y descargar tu video personalizado.`,
        },
      });
      const u = await prisma.user.findUnique({ where: { id: item.request.userId }, select: { pushEnabled: true, pushCommissions: true } });
      if (u?.pushEnabled && u.pushCommissions) {
        await sendWebPush({ externalUserIds: [item.request.userId], title: 'Tu video personalizado está listo', message: 'Ya puedes ver y descargar tu video.', url: '/videos' });
      }
    } catch { /* no romper */ }

    return { item: updated, allDelivered };
  });

  app.post('/custom-videos/:id/deliver', { preHandler: [authMiddleware, adminMiddleware] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const req = await prisma.customVideoRequest.findUnique({ where: { id }, include: { items: true } });
    if (!req) return reply.code(404).send({ error: 'Solicitud no encontrada' });
    if (req.items.length === 0 || !req.items.some(i => i.videoUrl)) return reply.code(400).send({ error: 'Sube al menos un video antes de entregar' });
    const updated = await prisma.customVideoRequest.update({ where: { id }, data: { status: 'ENTREGADO', locked: true } });
    try {
      await prisma.notification.create({ data: { userId: req.userId, title: '🎬 Tu video personalizado está listo', message: 'Ya puedes ver y descargar tus videos personalizados.' } });
      const u = await prisma.user.findUnique({ where: { id: req.userId }, select: { pushEnabled: true, pushCommissions: true } });
      if (u?.pushEnabled && u.pushCommissions) {
        await sendWebPush({ externalUserIds: [req.userId], title: 'Tu video personalizado está listo', message: 'Ya puedes ver y descargar tus videos.', url: '/videos' });
      }
    } catch { /* no romper */ }
    return { request: updated };
  });

  // ─── Registrar venta (crea comisiones PENDING alumno 25% + patrocinador 5%) ───
  const saleSchema = z.object({
    creatorId: z.string().uuid(),
    productId: z.string().uuid(),
    quantity: z.number().int().min(1).default(1),
    saleDate: z.string().datetime().optional(),
    notes: z.string().max(500).optional(),
  });

  app.post('/sales', { preHandler: [authMiddleware, adminMiddleware] }, async (request, reply) => {
    const body = saleSchema.parse(request.body);

    const creator = await prisma.tikTokCreator.findUnique({ where: { id: body.creatorId }, include: { campaign: true } });
    if (!creator) return reply.code(404).send({ error: 'Creador no encontrado' });
    const product = await prisma.tikTokProduct.findUnique({ where: { id: body.productId } });
    if (!product) return reply.code(404).send({ error: 'Producto no encontrado' });

    const saleDate = body.saleDate ? new Date(body.saleDate) : new Date();
    const total = Math.round(product.price * body.quantity * 100) / 100;

    // Modelo B: el % del TikToker se descuenta del pool (usuario% + patrocinador%).
    // El resto se reparte proporcional a los % configurados del producto.
    const poolPct = product.commissionRate + product.sponsorRate;
    const poolAmount = Math.round(total * poolPct / 100 * 100) / 100;
    const creatorPct = (Number(creator.creatorRate) > 0)
      ? Number(creator.creatorRate)
      : (Number(creator.campaign.creatorRate) || 0);
    const creatorAmount = Math.round(total * creatorPct / 100 * 100) / 100;
    const remaining = Math.max(0, Math.round((poolAmount - creatorAmount) * 100) / 100);
    const studentAmount = poolPct > 0 ? Math.round(remaining * (product.commissionRate / poolPct) * 100) / 100 : 0;
    const sponsorAmount = poolPct > 0 ? Math.round(remaining * (product.sponsorRate / poolPct) * 100) / 100 : 0;
    const studentPercent = total > 0 ? Math.round(studentAmount / total * 100 * 100) / 100 : 0;
    const sponsorPercent = total > 0 ? Math.round(sponsorAmount / total * 100 * 100) / 100 : 0;

    const campaign = creator.campaign;
    const user = await prisma.user.findUnique({ where: { id: campaign.userId } });

    const sale = await prisma.tikTokSale.create({
      data: {
        campaignId: campaign.id,
        creatorId: creator.id,
        productId: product.id,
        quantity: body.quantity,
        unitPrice: product.price,
        creatorRate: creatorPct,
        saleDate,
        notes: body.notes?.trim() || null,
        commissions: {
          create: [
            {
              userId: campaign.userId,
              type: 'STUDENT',
              percent: studentPercent,
              amount: studentAmount,
            },
            ...(user?.referrerId
              ? [{
                  userId: user.referrerId,
                  type: 'SPONSOR' as const,
                  percent: sponsorPercent,
                  amount: sponsorAmount,
                }]
              : []),
          ],
        },
      },
      include: { product: true, creator: true, commissions: true },
    });

    // Push al alumno: se registró una venta por su creador.
    // Si la aprobación automática está activa, las comisiones ya se acreditaron.
    const autoApprove = await getAutoApprove();
    let autoApproved = 0;
    if (autoApprove) {
      for (const c of sale.commissions) {
        try {
          await approveTikTokCommission(c.id, (request as any).user?.sub || 'auto');
          autoApproved++;
        } catch (err: any) {
          request.log.warn({ err }, 'No se pudo aprobar comisión automáticamente');
        }
      }
    }

    try {
      const alumno = await prisma.user.findUnique({ where: { id: campaign.userId }, select: { pushEnabled: true, pushCommissions: true } });
      if (alumno?.pushEnabled && alumno.pushCommissions) {
        await sendWebPush({
          externalUserIds: [campaign.userId],
          title: '¡Venta registrada! 🎉',
          message: autoApprove
            ? `${creator.name} vendió ${body.quantity} ${product.name} por ${fmtUSD(total)}. Ganaste ${fmtUSD(studentAmount)}.`
            : `${creator.name} vendió ${body.quantity} ${product.name} por ${fmtUSD(total)}. Tu comisión ${fmtUSD(studentAmount)} está pendiente.`,
          url: '/tiktok-shop',
        });
      }
      await prisma.notification.create({
        data: {
          userId: campaign.userId,
          type: 'tiktok',
          title: '¡Venta registrada! 🎉',
          message: autoApprove
            ? `${creator.name} vendió ${body.quantity} ${product.name} por ${fmtUSD(total)}. Ganaste ${fmtUSD(studentAmount)}.`
            : `${creator.name} vendió ${body.quantity} ${product.name} por ${fmtUSD(total)}. Ganaste ${fmtUSD(studentAmount)} (pendiente).`,
        },
      });
    } catch { /* no romper */ }

    const refreshedSale = await prisma.tikTokSale.findUnique({
      where: { id: sale.id },
      include: { product: true, creator: true, commissions: true },
    });

    return { sale: refreshedSale, autoApproved };
  });

  // ─── Eliminar venta (revierte comisiones aprobadas) ───
  app.delete('/sales/:id', { preHandler: [authMiddleware, adminMiddleware] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const sale = await prisma.tikTokSale.findUnique({ where: { id }, include: { commissions: true } });
    if (!sale) return reply.code(404).send({ error: 'Venta no encontrada' });

    await prisma.$transaction(async (tx) => {
      for (const c of sale.commissions) {
        if (c.status === 'APPROVED') {
          await tx.user.update({ where: { id: c.userId }, data: { balance: { decrement: c.amount } } });
        }
      }
      await tx.tikTokSale.delete({ where: { id } });
    });

    return { success: true };
  });

  // Recalcular comisiones de todas las ventas de una campaña con los % actuales
  // (producto: alumno/patrocinador; creador: comisión del TikToker). Ajusta saldos aprobados.
  app.post('/campaigns/:userId/recalculate-sales', { preHandler: [authMiddleware, adminMiddleware] }, async (request, reply) => {
    const { userId } = request.params as { userId: string };
    const campaign = await prisma.tikTokShopCampaign.findUnique({ where: { userId } });
    if (!campaign) return reply.code(404).send({ error: 'Este usuario no tiene campaña' });

    const owner = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, referrerId: true } });
    const referrerId = owner?.referrerId || null;

    const sales = await prisma.tikTokSale.findMany({
      where: { campaignId: campaign.id },
      include: { product: true, creator: true, commissions: true },
    });

    let updated = 0;
    for (const sale of sales) {
      const total = Math.round(sale.unitPrice * sale.quantity * 100) / 100;
      const poolPct = sale.product.commissionRate + sale.product.sponsorRate;
      const poolAmount = Math.round(total * poolPct / 100 * 100) / 100;
      const creatorPct = Number(sale.creator?.creatorRate) > 0
        ? Number(sale.creator.creatorRate)
        : (Number(campaign.creatorRate) || 0);
      const creatorAmount = Math.round(total * creatorPct / 100 * 100) / 100;
      const remaining = Math.max(0, Math.round((poolAmount - creatorAmount) * 100) / 100);
      const studentAmount = poolPct > 0 ? Math.round(remaining * (sale.product.commissionRate / poolPct) * 100) / 100 : 0;
      const sponsorAmount = poolPct > 0 ? Math.round(remaining * (sale.product.sponsorRate / poolPct) * 100) / 100 : 0;
      const studentPercent = total > 0 ? Math.round(studentAmount / total * 100 * 100) / 100 : 0;
      const sponsorPercent = total > 0 ? Math.round(sponsorAmount / total * 100 * 100) / 100 : 0;

      const student = sale.commissions.find(c => c.type === 'STUDENT');
      const sponsor = sale.commissions.find(c => c.type === 'SPONSOR');

      await prisma.$transaction(async (tx) => {
        const applyDelta = async (receiverId: string, delta: number, note: string) => {
          if (!delta) return;
          const u = await tx.user.findUnique({ where: { id: receiverId }, select: { balance: true } });
          if (!u) return;
          const next = Math.round((u.balance + delta) * 100) / 100;
          await tx.user.update({ where: { id: receiverId }, data: { balance: next } });
          await tx.balanceLog.create({
            data: { userId: receiverId, type: delta > 0 ? 'credit' : 'debit', amount: Math.abs(delta), balance: next, note },
          });
        };

        await tx.tikTokSale.update({ where: { id: sale.id }, data: { creatorRate: creatorPct } });

        if (student) {
          if (student.status === 'APPROVED') {
            await applyDelta(student.userId, Math.round((studentAmount - student.amount) * 100) / 100, `Ajuste recálculo comisión TikTok (${sale.product.name})`);
          }
          await tx.tikTokCommission.update({ where: { id: student.id }, data: { amount: studentAmount, percent: studentPercent } });
        } else {
          await tx.tikTokCommission.create({ data: { saleId: sale.id, userId, type: 'STUDENT', percent: studentPercent, amount: studentAmount, status: 'PENDING' } });
        }

        if (referrerId) {
          if (sponsor) {
            if (sponsor.status === 'APPROVED') {
              await applyDelta(sponsor.userId, Math.round((sponsorAmount - sponsor.amount) * 100) / 100, `Ajuste recálculo comisión sponsor TikTok (${sale.product.name})`);
            }
            await tx.tikTokCommission.update({ where: { id: sponsor.id }, data: { amount: sponsorAmount, percent: sponsorPercent } });
          } else {
            await tx.tikTokCommission.create({ data: { saleId: sale.id, userId: referrerId, type: 'SPONSOR', percent: sponsorPercent, amount: sponsorAmount, status: 'PENDING' } });
          }
        } else if (sponsor) {
          if (sponsor.status === 'APPROVED') {
            await applyDelta(sponsor.userId, -sponsor.amount, `Ajuste recálculo: se quita comisión sponsor TikTok (${sale.product.name})`);
          }
          await tx.tikTokCommission.delete({ where: { id: sponsor.id } });
        }
      });
      updated++;
    }

    return { success: true, sales: updated };
  });

  // ─── Comisiones pendientes (para aprobar) ───
  app.get('/commissions/pending', { preHandler: [authMiddleware, adminMiddleware] }, async () => {
    const commissions = await prisma.tikTokCommission.findMany({
      where: { status: 'PENDING' },
      orderBy: { createdAt: 'desc' },
      include: {
        sale: {
          include: {
            product: true,
            creator: true,
            campaign: { include: { user: { select: { firstName: true, lastName: true, username: true } } } },
          },
        },
        user: { select: { firstName: true, lastName: true, username: true, membershipStatus: true, membershipExpiresAt: true } },
      },
    });
    const total = commissions.reduce((s, c) => s + c.amount, 0);
    return { total, commissions };
  });

  app.post('/commissions/:id/approve', { preHandler: [authMiddleware, adminMiddleware] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const adminUser = (request as any).user as JWTPayload;
    try {
      await approveTikTokCommission(id, adminUser.sub);
    } catch (err: any) {
      if (err.message === 'Comisión no encontrada') return reply.code(404).send({ error: err.message });
      if (err.message === 'Esta comisión ya fue procesada') return reply.code(400).send({ error: err.message });
      throw err;
    }
    return { success: true };
  });

  app.post('/commissions/:id/reject', { preHandler: [authMiddleware, adminMiddleware] }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const existing = await prisma.tikTokCommission.findUnique({ where: { id } });
    if (!existing) return reply.code(404).send({ error: 'Comisión no encontrada' });
    if (existing.status !== 'PENDING') return reply.code(400).send({ error: 'Esta comisión ya fue procesada' });
    await prisma.tikTokCommission.update({ where: { id }, data: { status: 'REJECTED' } });
    return { success: true };
  });

  // ─── Historial global de comisiones TikTok ───
  app.get('/commissions', { preHandler: [authMiddleware, adminMiddleware] }, async () => {
    const commissions = await prisma.tikTokCommission.findMany({
      orderBy: { createdAt: 'desc' },
      take: 200,
      include: {
        sale: { include: { product: true, creator: true, campaign: { include: { user: { select: { firstName: true, lastName: true, username: true } } } } } },
        user: { select: { firstName: true, lastName: true, username: true } },
      },
    });
    return { commissions };
  });
}
