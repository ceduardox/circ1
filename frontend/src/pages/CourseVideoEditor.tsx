import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Film, Scissors, Sparkles, Play, TrendingUp, Rocket, CheckCircle2,
  Star, ArrowRight, ExternalLink, Subtitles, Crown, Users, BookOpen,
  DollarSign, Clapperboard, Smartphone, ChevronLeft, ShieldCheck,
  Laptop, Clock, Layers, ChevronDown, HelpCircle, Sliders, Video,
  Check, Volume2
} from 'lucide-react';

const PAYMENT_URL = 'https://whop.com/checkout/plan_w0YkjJkDlASx2/?session=chs_VkwhSwYhHn2sKC';

const courseMeta = [
  { icon: BookOpen, label: 'Nivel', value: 'Básico · Desde cero' },
  { icon: Smartphone, label: 'Herramienta', value: 'CapCut (Celular y PC)' },
  { icon: Layers, label: 'Programa', value: '6 módulos · 24 lecciones' },
  { icon: Clock, label: 'Modalidad', value: '100% online · A tu ritmo' },
];

const includes = [
  {
    icon: Scissors,
    title: 'Bases de CapCut desde cero',
    desc: 'Aprende a moverte en la interfaz, importar clips, cortar silencios y armar una línea de tiempo ordenada sin complicaciones.',
  },
  {
    icon: Smartphone,
    title: 'Edición vertical (9:16)',
    desc: 'Formato exacto para TikTok, Reels y YouTube Shorts pensado para verse nítido en cualquier pantalla de celular.',
  },
  {
    icon: Subtitles,
    title: 'Subtítulos y textos que retienen',
    desc: 'Genera subtítulos automáticos en español, corrige detalles rápido y agrega títulos de gancho en los primeros 3 segundos.',
  },
  {
    icon: Volume2,
    title: 'Audio claro y música en tendencia',
    desc: 'Limpia el ruido de tu grabación, equilibra el volumen de la música de fondo y añade efectos de sonido sutiles.',
  },
  {
    icon: Sliders,
    title: 'Ajustes de imagen y exportación',
    desc: 'Mejora brillo y contraste en segundos, agrega tomas de apoyo (B-roll) y exporta en 1080p sin que TikTok pierda calidad.',
  },
  {
    icon: TrendingUp,
    title: 'Videos pensados para vender',
    desc: 'Estructura sencilla de 3 pasos (gancho, valor y cierre) para presentar productos y oportunidades dentro de Círculo 1.',
  },
];

const modules = [
  {
    number: '01',
    title: 'Primeros pasos con CapCut (Desde cero)',
    duration: '4 lecciones',
    summary: 'Instala CapCut gratis y pierde el miedo a la pantalla de edición desde tu primer proyecto.',
    lessons: [
      'Cómo descargar e instalar CapCut en celular (Android/iPhone) y computadora (PC/Mac).',
      'Recorrido guiado por la interfaz: línea de tiempo, pistas, herramientas y vista previa.',
      'Cómo crear tu primer proyecto en formato vertical 9:16 para TikTok, Reels y Shorts.',
      'Orden básico de clips, fotos y audios para editar rápido sin perderte.',
    ],
  },
  {
    number: '02',
    title: 'Cortes limpios, ritmo y estructura',
    duration: '4 lecciones',
    summary: 'Convierte una grabación normal en un video dinámico que la gente ve hasta el final.',
    lessons: [
      'Cómo importar tus tomas y eliminar pausas largas, muletillas y errores al hablar.',
      'Cortes dinámicos y ritmo natural para mantener la atención en videos cortos.',
      'Zooms sutiles y cambios de encuadre básicos para darle movimiento a la cámara.',
      'Estructura simple de 3 bloques: Gancho inicial, desarrollo y llamado a la acción.',
    ],
  },
  {
    number: '03',
    title: 'Subtítulos automáticos y textos en pantalla',
    duration: '4 lecciones',
    summary: 'Haz que tu mensaje se entienda incluso si la persona ve el video sin sonido.',
    lessons: [
      'Cómo generar subtítulos automáticos en español dentro de CapCut paso a paso.',
      'Cómo corregir palabras, dividir líneas y sincronizar el texto con tu voz.',
      'Elección de tipografías legibles, colores con contraste y títulos de gancho.',
      'Zonas seguras de TikTok y Reels para que los botones no tapen tus textos.',
    ],
  },
  {
    number: '04',
    title: 'Audio, música de fondo y transiciones',
    duration: '4 lecciones',
    summary: 'Un buen sonido hace que un video grabado con celular se perciba mucho más profesional.',
    lessons: [
      'Cómo mejorar el volumen y reducir el ruido ambiental de tu voz en CapCut.',
      'Cómo agregar música de fondo y bajar los decibeles para que siempre se escuche tu voz.',
      'Efectos de sonido básicos (pop, transición suave, énfasis) sin sobrecargar el video.',
      'Transiciones limpias y naturales: cuáles funcionan y cuáles conviene evitar.',
    ],
  },
  {
    number: '05',
    title: 'Tomas de apoyo, color básico y exportación',
    duration: '4 lecciones',
    summary: 'Pule el acabado visual de tus videos y expórtalos con la configuración correcta.',
    lessons: [
      'Cómo superponer fotos, capturas y tomas de producto (Overlay / B-roll) sobre tu voz.',
      'Ajustes básicos de brillo, contraste y nitidez para lograr una imagen limpia.',
      'Configuración recomendada de exportación (1080p y 30/60 fps) lista para redes.',
      'Checklist rápido de 60 segundos antes de guardar y publicar tu video.',
    ],
  },
  {
    number: '06',
    title: 'Proyecto práctico: tu primer video para Círculo 1',
    duration: '4 lecciones',
    summary: 'Aplica todo lo aprendido editando un video completo de principio a fin.',
    lessons: [
      'Consejos básicos de luz natural y encuadre para grabar en casa solo con tu celular.',
      'Edición guiada de un video de presentación/producto de 30 segundos en CapCut.',
      'Cómo reutilizar el mismo video en TikTok Shop, Instagram Reels y Estados de WhatsApp.',
      'Flujo de trabajo sencillo para grabar y editar tus videos semanales sin bloquearte.',
    ],
  },
];

const capcutBenefits = [
  'Puedes usar la versión gratuita de CapCut para completar todo el curso básico.',
  'Funciona tanto en celular (iOS y Android) como en computadora (Windows y Mac).',
  'Incluye subtítulos automáticos en español, música, textos y ajustes en un solo lugar.',
  'No necesitas una computadora costosa ni experiencia previa con programas complejos.',
];

const codigo1 = [
  'Crea el contenido de tus propios productos y de tu marca sin depender de terceros.',
  'Promociona tu tienda de TikTok Shop con videos claros, cortos y bien editados.',
  'Construye una marca personal constante que atrae clientes y nuevos referidos.',
  'Monetiza como creador y afiliado aplicando lo aprendido dentro de Círculo 1.',
  'Complementa tu equipo enseñando una base simple y replicable de creación de video.',
  'Edita demostraciones y reseñas de suplementos y productos de Ryztor en minutos.',
];

const forWho = [
  'Principiantes absolutos que nunca han editado un video y quieren aprender paso a paso.',
  'Emprendedores que desean grabar y editar sus propios videos con el celular.',
  'Miembros de Círculo 1 que buscan producir contenido constante para TikTok Shop y redes.',
  'Creadores que ya suben videos pero quieren mejorar cortes, subtítulos, audio y ritmo.',
];

const requirements = [
  'Un celular (Android o iPhone) o una computadora básica.',
  'Tener instalada la app gratuita de CapCut.',
  'Conexión a internet para ver las lecciones a tu ritmo.',
  'Ganas de practicar: desde el primer módulo editarás tus propios clips.',
];

const faqs = [
  {
    q: '¿Necesito experiencia previa editando videos?',
    a: 'No. El curso está diseñado en nivel básico, empezando desde cómo instalar CapCut y abrir tu primer proyecto hasta exportar un video completo listo para publicar.',
  },
  {
    q: '¿Tengo que pagar CapCut Pro para tomar el curso?',
    a: 'No es obligatorio. Todas las bases de cortes, ritmo, textos, audio, ajustes y exportación están explicadas usando herramientas accesibles en la versión gratuita de CapCut.',
  },
  {
    q: '¿Puedo hacer todo el curso solo desde mi celular?',
    a: 'Sí. CapCut tiene las mismas funciones esenciales en celular (iPhone y Android) y en computadora, así que puedes editar desde el dispositivo que ya tienes.',
  },
  {
    q: '¿Cómo recibo acceso una vez que hago el pago?',
    a: 'El pago de $160 es único y se procesa de forma segura a través de Whop. Al completarlo, recibes acceso inmediato para ver las lecciones a tu propio ritmo.',
  },
  {
    q: '¿Me sirve para crear videos de productos y TikTok Shop?',
    a: 'Sí. El temario está pensado específicamente para videos verticales (9:16) y cierra con un proyecto práctico para grabar y editar tu primer video de presentación o producto.',
  },
];

export function CourseVideoEditorPage() {
  const [openModule, setOpenModule] = useState<string | null>('01');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-900 text-gray-900 dark:text-dark-100">
      {/* Header público */}
      <header className="sticky top-0 z-30 bg-white/90 dark:bg-dark-900/90 backdrop-blur-md border-b border-gray-200/70 dark:border-dark-700">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5">
            <img src="/images/logo.png" alt="Círculo 1" className="h-8 w-auto" />
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-gray-600 dark:text-dark-300">
            <a href="#capcut" className="hover:text-fuchsia-600 dark:hover:text-fuchsia-400 transition-colors">¿Por qué CapCut?</a>
            <a href="#temario" className="hover:text-fuchsia-600 dark:hover:text-fuchsia-400 transition-colors">Temario</a>
            <a href="#aplicacion" className="hover:text-fuchsia-600 dark:hover:text-fuchsia-400 transition-colors">Aplicación</a>
            <a href="#faq" className="hover:text-fuchsia-600 dark:hover:text-fuchsia-400 transition-colors">Preguntas</a>
          </nav>

          <div className="flex items-center gap-3">
            <Link to="/login" className="text-xs font-semibold text-gray-600 dark:text-dark-300 hover:text-gray-900 dark:hover:text-white">
              Iniciar sesión
            </Link>
            <a
              href={PAYMENT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 rounded-xl bg-fuchsia-600 text-white text-xs font-bold hover:bg-fuchsia-500 transition-colors shadow-sm"
            >
              Inscribirme · $160
            </a>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-6 sm:py-8 space-y-10 sm:space-y-12 animate-fade-in">
        <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 dark:text-dark-400 hover:text-gray-800 dark:hover:text-dark-100">
          <ChevronLeft className="w-4 h-4" /> Volver al inicio
        </Link>

        {/* HERO SPLIT CON IMAGEN REAL */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-violet-950 to-fuchsia-950 text-white shadow-2xl border border-white/10">
          <div className="absolute -top-20 -right-20 w-80 h-80 bg-fuchsia-500/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-16 w-72 h-72 bg-amber-400/15 rounded-full blur-3xl pointer-events-none" />

          <div className="relative p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur border border-white/20 text-[11px] font-bold uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" /> Curso básico desde cero
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 text-[11px] font-bold">
                  <Scissors className="w-3.5 h-3.5" /> 100% práctico con CapCut
                </span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-black leading-[1.1] tracking-tight">
                Curso Básico de <span className="text-amber-300">Edición de Video</span> con CapCut
              </h1>

              <p className="text-white/85 text-sm sm:text-base max-w-xl leading-relaxed">
                Aprende paso a paso a editar videos verticales limpios, dinámicos y listos para vender en
                TikTok, Reels y Shorts usando únicamente <b className="text-white">CapCut</b> desde tu celular o computadora.
                Sin tecnicismos ni experiencia previa.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl sm:text-5xl font-black text-white">$160</span>
                  <span className="text-xs sm:text-sm text-white/70">USD · pago único</span>
                </div>
                <a
                  href={PAYMENT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-amber-300 to-amber-400 text-slate-950 font-black text-sm hover:from-amber-200 hover:to-amber-300 transition-all shadow-lg shadow-amber-400/20 active:scale-[0.98]"
                >
                  <Play className="w-4 h-4 fill-slate-950" /> Inscribirme ahora <ArrowRight className="w-4 h-4" />
                </a>
                <a
                  href="#temario"
                  className="inline-flex items-center gap-1.5 px-4 py-3.5 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs sm:text-sm font-bold transition-all"
                >
                  Ver temario completo
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-[11px] text-white/70">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Pago seguro vía Whop
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-300" /> Acceso inmediato
                </span>
                <span className="flex items-center gap-1.5">
                  <Smartphone className="w-3.5 h-3.5 text-sky-300" /> Celular o PC
                </span>
              </div>
            </div>

            {/* Imagen Hero */}
            <div className="lg:col-span-5">
              <div className="relative rounded-2xl overflow-hidden border border-white/15 shadow-2xl bg-slate-900">
                <img
                  src="/images/curso-editor/hero-studio.jpg"
                  alt="Creador editando un video vertical en línea de tiempo con CapCut"
                  className="w-full aspect-[16/11] object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 bg-slate-950/75 backdrop-blur-md border border-white/10 rounded-xl px-3.5 py-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-fuchsia-500 to-pink-600 flex items-center justify-center shrink-0">
                      <Video className="w-4 h-4 text-white" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate">Flujo real en CapCut</p>
                      <p className="text-[11px] text-white/70 truncate">Cortes, subtítulos y audio paso a paso</p>
                    </div>
                  </div>
                  <span className="px-2 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 text-[10px] font-bold shrink-0">
                    9:16 HD
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* BARRA DE DATOS CLAVE DEL CURSO */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {courseMeta.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="bg-white dark:bg-dark-800 rounded-2xl border border-gray-200/80 dark:border-dark-700 shadow-sm p-4 flex items-center gap-3.5"
              >
                <div className="w-10 h-10 rounded-xl bg-fuchsia-50 dark:bg-fuchsia-950/40 text-fuchsia-600 dark:text-fuchsia-400 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400 dark:text-dark-400">
                    {item.label}
                  </p>
                  <p className="text-xs sm:text-sm font-bold text-gray-900 dark:text-dark-100 truncate">
                    {item.value}
                  </p>
                </div>
              </div>
            );
          })}
        </section>

        {/* POR QUÉ CAPCUT + IMAGEN MÓVIL */}
        <section
          id="capcut"
          className="bg-white dark:bg-dark-800 rounded-3xl border border-gray-200/80 dark:border-dark-700 shadow-sm overflow-hidden"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
            <div className="lg:col-span-5 h-full">
              <img
                src="/images/curso-editor/capcut-mobile.jpg"
                alt="Editando un video vertical paso a paso desde el celular con CapCut"
                className="w-full h-full min-h-[260px] object-cover"
                loading="lazy"
              />
            </div>

            <div className="lg:col-span-7 p-6 sm:p-8 space-y-4">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-50 dark:bg-violet-950/40 text-violet-700 dark:text-violet-300 text-[11px] font-bold uppercase tracking-wider">
                <Smartphone className="w-3.5 h-3.5" /> Herramienta principal: CapCut
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-dark-100 leading-snug">
                No necesitas programas complejos ni cámara profesional para editar bien
              </h2>
              <p className="text-xs sm:text-sm text-gray-600 dark:text-dark-300 leading-relaxed">
                En este curso básico nos enfocamos al 100% en <b>CapCut</b> porque es la herramienta más práctica,
                rápida y accesible para creadores y emprendedores. Aprenderás un método limpio que puedes replicar
                todos los días desde tu celular o laptop.
              </p>

              <ul className="space-y-2.5 pt-1">
                {capcutBenefits.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-xs sm:text-sm text-gray-700 dark:text-dark-200">
                    <span className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3 h-3" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-2 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gray-100 dark:bg-dark-700 text-xs font-semibold text-gray-700 dark:text-dark-200">
                  <Smartphone className="w-3.5 h-3.5 text-fuchsia-600" /> CapCut iOS & Android
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gray-100 dark:bg-dark-700 text-xs font-semibold text-gray-700 dark:text-dark-200">
                  <Laptop className="w-3.5 h-3.5 text-violet-600" /> CapCut Windows & Mac
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* QUÉ VAS A DOMINAR */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="text-lg sm:text-2xl font-black text-gray-900 dark:text-dark-100 flex items-center gap-2">
                <Clapperboard className="w-5 h-5 text-fuchsia-600" /> ¿Qué vas a aprender en este curso?
              </h2>
              <p className="text-xs sm:text-sm text-gray-500 dark:text-dark-400 mt-1">
                Habilidades fundamentales y concretas para editar videos con seguridad desde tu primera semana.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {includes.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="bg-white dark:bg-dark-800 rounded-3xl border border-gray-200/80 dark:border-dark-700 shadow-sm p-5 hover:shadow-md hover:-translate-y-0.5 transition-all"
                >
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-600 text-white flex items-center justify-center shadow-md shadow-fuchsia-500/20">
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <p className="font-bold text-gray-900 dark:text-dark-100 text-sm sm:text-base mt-3.5">{f.title}</p>
                  <p className="text-xs sm:text-sm text-gray-500 dark:text-dark-400 mt-1.5 leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* TEMARIO DETALLADO PASO A PASO */}
        <section id="temario" className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-fuchsia-600 dark:text-fuchsia-400">
                Contenido detallado
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-dark-100 mt-1 flex items-center gap-2">
                <Film className="w-5 h-5 text-fuchsia-600" /> Temario del curso paso a paso
              </h2>
              <p className="text-xs sm:text-sm text-gray-500 dark:text-dark-400 mt-1">
                6 módulos progresivos (24 lecciones prácticas) diseñados para llevarte de cero a publicar tu primer video editado en CapCut.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpenModule(openModule === 'ALL' ? null : 'ALL')}
              className="self-start sm:self-auto px-3.5 py-2 rounded-xl bg-white dark:bg-dark-800 border border-gray-200 dark:border-dark-700 text-xs font-bold text-gray-700 dark:text-dark-200 hover:border-fuchsia-400 transition-colors"
            >
              {openModule === 'ALL' ? 'Contraer módulos' : 'Ver todas las lecciones'}
            </button>
          </div>

          <div className="space-y-3">
            {modules.map((mod) => {
              const isOpen = openModule === 'ALL' || openModule === mod.number;
              return (
                <div
                  key={mod.number}
                  className="bg-white dark:bg-dark-800 rounded-2xl border border-gray-200/80 dark:border-dark-700 shadow-sm overflow-hidden transition-all"
                >
                  <button
                    type="button"
                    onClick={() => setOpenModule(isOpen && openModule !== 'ALL' ? null : mod.number)}
                    className="w-full p-4 sm:p-5 flex items-center justify-between gap-4 text-left hover:bg-gray-50/80 dark:hover:bg-dark-750 transition-colors"
                  >
                    <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                      <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-600 text-white font-black text-xs flex items-center justify-center shrink-0 shadow-sm">
                        M{mod.number}
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-bold text-sm sm:text-base text-gray-900 dark:text-dark-100">
                            {mod.title}
                          </h3>
                          <span className="px-2 py-0.5 rounded-full bg-fuchsia-50 dark:bg-fuchsia-950/40 text-fuchsia-700 dark:text-fuchsia-300 text-[10px] font-bold">
                            {mod.duration}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 dark:text-dark-400 mt-0.5 line-clamp-2">
                          {mod.summary}
                        </p>
                      </div>
                    </div>

                    <ChevronDown
                      className={`w-5 h-5 text-gray-400 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-fuchsia-600' : ''
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div className="px-4 sm:px-5 pb-5 pt-2 border-t border-gray-100 dark:border-dark-700 bg-gray-50/50 dark:bg-dark-900/30">
                      <ul className="space-y-2.5">
                        {mod.lessons.map((lesson, idx) => (
                          <li key={lesson} className="flex items-start gap-2.5 text-xs sm:text-sm text-gray-700 dark:text-dark-200">
                            <span className="w-5 h-5 rounded-full bg-white dark:bg-dark-800 border border-gray-200 dark:border-dark-600 text-[10px] font-bold text-fuchsia-600 dark:text-fuchsia-400 flex items-center justify-center shrink-0 mt-0.5">
                              {idx + 1}
                            </span>
                            <span className="leading-relaxed">{lesson}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* APLICACIÓN EN CÍRCULO 1 + IMAGEN CREADORA UGC */}
        <section
          id="aplicacion"
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-8 border border-white/10 shadow-xl"
        >
          <div className="absolute -top-12 -right-12 w-56 h-56 bg-fuchsia-500/20 rounded-full blur-3xl pointer-events-none" />
          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-amber-300">
                <Crown className="w-4 h-4" /> Aplícalo directo en Círculo 1
              </div>
              <h2 className="text-xl sm:text-3xl font-black leading-tight">
                Lo que editas en CapCut lo conviertes en ventas reales
              </h2>
              <p className="text-xs sm:text-sm text-white/80 leading-relaxed max-w-2xl">
                No es teoría para guardar en una carpeta: cada técnica básica está enfocada en que puedas grabar un producto
                en tu casa con luz natural, editarlo rápido y publicarlo para generar resultados.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {codigo1.map((t) => (
                  <div key={t} className="flex items-start gap-2.5 rounded-2xl bg-white/5 border border-white/10 p-3.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <p className="text-xs sm:text-sm text-white/90 leading-relaxed">{t}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl overflow-hidden border border-white/15 shadow-2xl">
                <img
                  src="/images/curso-editor/product-filming.jpg"
                  alt="Creadora grabando un video de producto desde casa con celular y trípode"
                  className="w-full aspect-[4/3] object-cover"
                  loading="lazy"
                />
                <div className="bg-slate-950/90 px-4 py-3 border-t border-white/10">
                  <p className="text-xs font-bold text-white">Ejemplo práctico del Módulo 6</p>
                  <p className="text-[11px] text-white/70 mt-0.5">
                    Grabación casera con luz natural + edición limpia en CapCut lista para TikTok Shop.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* PARA QUIÉN ES + QUÉ NECESITAS + IMAGEN WORKFLOW */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-5 bg-white dark:bg-dark-800 rounded-3xl border border-gray-200/80 dark:border-dark-700 shadow-sm overflow-hidden flex flex-col">
            <img
              src="/images/curso-editor/creator-workflow.jpg"
              alt="Emprendedor revisando su video vertical editado desde su escritorio en casa"
              className="w-full aspect-[4/3] object-cover"
              loading="lazy"
            />
            <div className="p-5 flex-1 flex flex-col justify-center">
              <h3 className="font-black text-gray-900 dark:text-dark-100 text-sm sm:text-base flex items-center gap-2">
                <Laptop className="w-4 h-4 text-violet-600" /> ¿Qué necesitas para empezar?
              </h3>
              <ul className="mt-3 space-y-2">
                {requirements.map((req) => (
                  <li key={req} className="flex items-start gap-2 text-xs sm:text-sm text-gray-600 dark:text-dark-300">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{req}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col gap-5">
            <div className="bg-white dark:bg-dark-800 rounded-3xl border border-gray-200/80 dark:border-dark-700 shadow-sm p-6 flex-1">
              <h3 className="font-black text-base sm:text-lg text-gray-900 dark:text-dark-100 flex items-center gap-2">
                <Users className="w-5 h-5 text-emerald-600" /> ¿Para quién es este curso?
              </h3>
              <p className="text-xs text-gray-500 dark:text-dark-400 mt-1">
                Pensado para personas reales que quieren aprender una habilidad práctica sin abrumarse.
              </p>
              <ul className="mt-4 space-y-3">
                {forWho.map((t) => (
                  <li key={t} className="flex items-start gap-2.5 text-xs sm:text-sm text-gray-700 dark:text-dark-200">
                    <Star className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{t}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/15 dark:to-orange-900/15 rounded-3xl border border-amber-200/80 dark:border-amber-900/40 p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-amber-700 dark:text-amber-300 font-black text-sm sm:text-base">
                    <Rocket className="w-5 h-5" /> Empieza hoy a editar tus propios videos
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-amber-200/70 dark:bg-amber-900/50 text-amber-900 dark:text-amber-200 text-xs font-black">
                    $160 USD
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-gray-700 dark:text-dark-300 mt-2 leading-relaxed">
                  Un solo pago de <b>$160</b> te da acceso completo a los 6 módulos prácticos de CapCut para que
                  avances a tu ritmo y publiques desde el primer día.
                </p>
              </div>
              <a
                href={PAYMENT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl bg-gradient-to-r from-fuchsia-600 to-pink-600 text-white font-black text-sm hover:from-fuchsia-500 hover:to-pink-500 transition-all shadow-lg shadow-fuchsia-600/25 active:scale-[0.98]"
              >
                <DollarSign className="w-4 h-4" /> Comprar curso básico por $160 <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </section>

        {/* PREGUNTAS FRECUENTES */}
        <section id="faq" className="space-y-4">
          <div>
            <h2 className="text-lg sm:text-2xl font-black text-gray-900 dark:text-dark-100 flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-fuchsia-600" /> Preguntas frecuentes
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-dark-400 mt-1">
              Resolvemos las dudas más comunes antes de inscribirte.
            </p>
          </div>

          <div className="space-y-2.5">
            {faqs.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="bg-white dark:bg-dark-800 rounded-2xl border border-gray-200/80 dark:border-dark-700 shadow-sm overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full p-4 sm:p-5 flex items-center justify-between gap-4 text-left hover:bg-gray-50/80 dark:hover:bg-dark-750 transition-colors"
                  >
                    <span className="font-bold text-xs sm:text-sm text-gray-900 dark:text-dark-100">{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-gray-400 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-fuchsia-600' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-4 sm:px-5 pb-4 text-xs sm:text-sm text-gray-600 dark:text-dark-300 leading-relaxed border-t border-gray-100 dark:border-dark-700 pt-3">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <footer className="pt-2 pb-6 text-center space-y-2">
          <p className="text-[11px] text-gray-400 dark:text-dark-500">
            Pago procesado de forma segura por Whop · Curso Básico de Edición de Video con CapCut · Círculo 1.
          </p>
        </footer>
      </div>
    </div>
  );
}
