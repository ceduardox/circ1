import { Link } from 'react-router-dom';
import {
  Film, Scissors, Wand2, Sparkles, Play, TrendingUp, Rocket, CheckCircle2,
  Star, ArrowRight, ExternalLink, Music, Subtitles, Zap, Crown, Users, BookOpen,
  DollarSign, Clapperboard, Smartphone, ChevronLeft, ShieldCheck
} from 'lucide-react';

const PAYMENT_URL = 'https://whop.com/checkout/plan_w0YkjJkDlASx2/?session=chs_VkwhSwYhHn2sKC';

const includes = [
  { icon: Scissors, title: 'Fundamentos de edición', desc: 'Cortes, ritmo, transiciones y narrativa visual desde cero.' },
  { icon: Smartphone, title: 'Edición vertical viral', desc: 'Optimizado para TikTok, Reels y Shorts (9:16).' },
  { icon: Wand2, title: 'CapCut, Premiere y IA', desc: 'Herramientas pro + inteligencia artificial para editar el doble de rápido.' },
  { icon: Film, title: 'Guiones y storytelling', desc: 'Estructura de video: hook, desarrollo y cierre que convierte.' },
  { icon: Subtitles, title: 'Subtítulos y música', desc: 'Textos animados, sonidos en tendencia y efectos que retienen.' },
  { icon: TrendingUp, title: 'Optimización para vender', desc: 'Exportar en calidad correcta y publicar para maximizar alcance.' },
];

const codigo1 = [
  'Crea el contenido de tus propios productos y de tu marca.',
  'Promociona tu tienda de TikTok Shop con videos que venden.',
  'Construye una marca personal que atrae clientes y referidos.',
  'Monetiza como creador y afiliado dentro de Círculo 1.',
  'Complementa tu franquicia: tú controlas el contenido de tu equipo.',
  'Aplica edición a la venta de suplementos y productos de Ryztor.',
];

const forWho = [
  'Emprendedores que quieren vender con video.',
  'Miembros de Círculo 1 que buscan producir su propio contenido.',
  'Creadores que quieren mejorar la calidad de sus videos.',
  'Quien quiera aprender edición desde cero, paso a paso.',
];

export function CourseVideoEditorPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-dark-900 text-gray-900 dark:text-dark-100">
      <header className="bg-white/90 dark:bg-dark-900/90 backdrop-blur border-b border-gray-200/70 dark:border-dark-700">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <img src="/images/logo.png" alt="Círculo 1" className="h-8 w-auto" />
          </Link>
          <div className="flex items-center gap-3">
            <Link to="/login" className="text-xs font-semibold text-gray-600 dark:text-dark-300 hover:text-gray-900 dark:hover:text-white">Iniciar sesión</Link>
            <a href={PAYMENT_URL} target="_blank" rel="noopener noreferrer" className="px-3.5 py-2 rounded-xl bg-fuchsia-600 text-white text-xs font-bold hover:bg-fuchsia-500 transition-colors">Comprar</a>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-6 space-y-8 animate-fade-in">
        <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 dark:text-dark-400 hover:text-gray-800 dark:hover:text-dark-100">
          <ChevronLeft className="w-4 h-4" /> Volver al inicio
        </Link>

      {/* HERO */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-violet-700 via-fuchsia-700 to-pink-600 text-white shadow-xl">
        <div className="absolute -top-16 -right-16 w-72 h-72 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-20 -left-10 w-64 h-64 bg-amber-400/20 rounded-full blur-3xl" />
        <div className="relative p-6 sm:p-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur border border-white/20 text-[11px] font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" /> Curso exclusivo
          </div>
          <h1 className="text-3xl sm:text-5xl font-black leading-tight tracking-tight mt-4 max-w-2xl">
            Editor de Video <span className="text-amber-300">Profesional</span>
          </h1>
          <p className="text-white/85 text-sm sm:text-base mt-3 max-w-2xl leading-relaxed">
            Aprende a editar videos que venden: TikTok, Reels y Shorts. Domina CapCut, Premiere e IA,
            y aplica todo al contenido de tus productos en Círculo 1.
          </p>

          <div className="flex flex-wrap items-center gap-4 mt-6">
            <div className="flex items-baseline gap-2">
              <span className="text-4xl sm:text-5xl font-black text-white">$160</span>
              <span className="text-sm text-white/70">pago único</span>
            </div>
            <a
              href={PAYMENT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-white text-fuchsia-700 font-black text-sm hover:bg-amber-50 transition-all shadow-lg active:scale-[0.98]"
            >
              <Play className="w-4 h-4" /> Comprar ahora <ArrowRight className="w-4 h-4" />
            </a>
          </div>
          <p className="text-[11px] text-white/60 mt-3 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5" /> Pago seguro vía Whop · acceso inmediato
          </p>
        </div>
      </div>

      {/* Incluye */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg sm:text-xl font-black text-gray-900 dark:text-dark-100 flex items-center gap-2">
            <Clapperboard className="w-5 h-5 text-fuchsia-600" /> ¿Qué incluye el curso?
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-dark-400 mt-1">Todo lo que necesitas para editar como un profesional, desde cero.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {includes.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="bg-white dark:bg-dark-800 rounded-3xl border border-gray-200/80 dark:border-dark-700 shadow-sm p-4 hover:shadow-md hover:-translate-y-0.5 transition-all">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-600 text-white flex items-center justify-center shadow-md shadow-fuchsia-500/20">
                  <Icon className="w-5 h-5" />
                </div>
                <p className="font-bold text-gray-900 dark:text-dark-100 text-sm mt-3">{f.title}</p>
                <p className="text-xs text-gray-500 dark:text-dark-400 mt-1 leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Código 1 */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white p-5 sm:p-7">
        <div className="absolute -top-10 -right-10 w-48 h-48 bg-fuchsia-500/20 rounded-full blur-3xl" />
        <div className="relative">
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-amber-300">
            <Crown className="w-4 h-4" /> Aplícalo en Círculo 1
          </div>
          <h2 className="text-lg sm:text-2xl font-black mt-2">Lo que aprendes, lo usas para crecer aquí</h2>
          <p className="text-sm text-white/75 mt-2 max-w-2xl">
            La edición es la herramienta; Círculo 1 es donde la conviertes en ventas y comisiones.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-5">
            {codigo1.map((t) => (
              <div key={t} className="flex items-start gap-2.5 rounded-2xl bg-white/5 border border-white/10 p-3">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <p className="text-xs sm:text-sm text-white/85 leading-relaxed">{t}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Para quién es */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white dark:bg-dark-800 rounded-3xl border border-gray-200/80 dark:border-dark-700 shadow-sm p-5">
          <h3 className="font-black text-gray-900 dark:text-dark-100 flex items-center gap-2">
            <Users className="w-5 h-5 text-emerald-600" /> ¿Para quién es?
          </h3>
          <ul className="mt-3 space-y-2">
            {forWho.map((t) => (
              <li key={t} className="flex items-start gap-2 text-sm text-gray-600 dark:text-dark-300">
                <Star className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" /> {t}
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/10 dark:to-orange-900/10 rounded-3xl border border-amber-200/70 dark:border-amber-900/40 p-5 flex flex-col justify-center">
          <div className="flex items-center gap-2 text-amber-700 dark:text-amber-300 font-black">
            <Rocket className="w-5 h-5" /> Empieza hoy
          </div>
          <p className="text-sm text-gray-600 dark:text-dark-300 mt-2">
            Acceso al curso por un único pago de <b>$160</b>. Aprende a tu ritmo y aplica desde el primer día.
          </p>
          <a
            href={PAYMENT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-fuchsia-600 to-pink-600 text-white font-black text-sm hover:from-fuchsia-500 hover:to-pink-500 transition-all shadow-lg shadow-fuchsia-600/25 active:scale-[0.98]"
          >
            <DollarSign className="w-4 h-4" /> Comprar por $160 <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </section>

      <p className="text-center text-[11px] text-gray-400 dark:text-dark-500">
        Pago procesado de forma segura por Whop. Al comprar aceptas las condiciones del curso.
      </p>
      </div>
    </div>
  );
}
