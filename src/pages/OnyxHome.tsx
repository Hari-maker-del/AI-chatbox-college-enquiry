import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, AudioLines, Download, BrainCircuit, CalendarDays, ShieldCheck, Sparkles, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useOnyxTheme } from "@/hooks/useOnyxTheme";
import { useInstallPrompt } from "@/hooks/useInstallPrompt";

const capabilities = [
  { icon: BrainCircuit, title: "Think with context", detail: "Work through questions, ideas, research and decisions." },
  { icon: AudioLines, title: "Speak naturally", detail: "A voice-first experience is part of the core roadmap." },
  { icon: CalendarDays, title: "Stay organised", detail: "Bring tasks, notes and reminders into one place." },
  { icon: ShieldCheck, title: "You stay in control", detail: "Important actions will require your approval." },
];

export default function OnyxHome() {
  const navigate = useNavigate();
  const { user, isLoading } = useAuth();
  useOnyxTheme();
  const { canInstall, showIOSHint, install } = useInstallPrompt();

  return (
    <main className="min-h-screen overflow-hidden bg-[#080b12] text-slate-100">
      <div className="pointer-events-none fixed inset-0 opacity-40" aria-hidden="true">
        <div className="absolute -top-48 left-1/2 h-[34rem] w-[34rem] -translate-x-1/2 rounded-full bg-blue-600/20 blur-[130px]" />
        <div className="absolute right-[-12rem] top-[35rem] h-[28rem] w-[28rem] rounded-full bg-cyan-500/10 blur-[120px]" />
      </div>
      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-5 pb-5 pt-[max(1.25rem,env(safe-area-inset-top))] sm:px-8">
        <a href="/" className="flex items-center gap-3" aria-label="ONYX home">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-400/30 bg-blue-500/10 text-lg font-semibold text-blue-300">O</span>
          <span className="text-lg font-semibold tracking-[0.22em]">ONYX</span>
        </a>
        <div className="flex items-center gap-2 sm:gap-3">
          {canInstall && (
            <Button variant="ghost" onClick={() => void install()} className="text-slate-300 hover:bg-slate-800 hover:text-white">
              <Download className="mr-2 h-4 w-4" /> Install app
            </Button>
          )}
          {user ? (
            <Button variant="outline" onClick={() => navigate("/chat")} className="border-slate-700 bg-slate-900/70 text-slate-100 hover:bg-slate-800">Open assistant <ArrowRight className="ml-2 h-4 w-4" /></Button>
          ) : (
            <Button variant="ghost" onClick={() => navigate("/auth")} className="text-slate-300 hover:bg-slate-800 hover:text-white"><UserRound className="mr-2 h-4 w-4" /> Sign in</Button>
          )}
        </div>
      </header>

      <section className="relative z-10 mx-auto flex max-w-5xl flex-col items-center px-5 pb-20 pt-20 text-center sm:px-8 sm:pt-28">
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55 }} className="mb-7 inline-flex items-center gap-2 rounded-full border border-blue-400/20 bg-blue-400/[0.07] px-4 py-2 text-xs font-medium tracking-wide text-blue-200">
          <Sparkles className="h-3.5 w-3.5" /> YOUR PERSONAL AI
        </motion.div>
        <motion.h1 initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.65, delay: 0.08 }} className="max-w-4xl text-5xl font-semibold leading-[1.08] tracking-tight text-white sm:text-7xl">
          One assistant.
          <span className="block text-blue-300">More possibilities.</span>
        </motion.h1>
        <motion.p initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.65, delay: 0.16 }} className="mt-7 max-w-2xl text-base leading-8 text-slate-400 sm:text-lg">
          A personal AI designed to understand you, think alongside you and help get things done — with you in control.
        </motion.p>
        <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.65, delay: 0.24 }} className="mt-10 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
          <Button size="lg" onClick={() => navigate(user ? "/chat" : "/auth")} disabled={isLoading} className="h-12 rounded-xl bg-blue-600 px-7 text-white hover:bg-blue-500">
            Start with ONYX <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
          <Button size="lg" variant="outline" onClick={() => document.getElementById("capabilities")?.scrollIntoView({ behavior: "smooth" })} className="h-12 rounded-xl border-slate-700 bg-slate-900/50 px-7 text-slate-200 hover:bg-slate-800">
            Explore capabilities
          </Button>
        </motion.div>
        {showIOSHint && (
          <p className="mt-6 text-xs text-slate-500">
            On iPhone: tap <span className="text-slate-300">Share</span>, then <span className="text-slate-300">Add to Home Screen</span> to install ONYX.
          </p>
        )}
        <div className="mt-16 flex items-center gap-3 text-xs text-slate-500">
          <span className="h-2 w-2 rounded-full bg-emerald-400" /> Personal by design <span className="text-slate-700">•</span> Permission before important actions
        </div>
      </section>

      <section id="capabilities" className="relative z-10 mx-auto max-w-6xl px-5 pb-24 sm:px-8">
        <div className="mb-8 max-w-xl">
          <p className="text-xs font-semibold tracking-[0.2em] text-blue-300">BUILT AROUND YOU</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl">An assistant that works your way.</h2>
          <p className="mt-3 text-sm leading-7 text-slate-400">ONYX is being developed in stages. These are the core capabilities guiding the build.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {capabilities.map(({ icon: Icon, title, detail }, index) => (
            <motion.article key={title} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.06 }} className="rounded-2xl border border-slate-800 bg-slate-900/55 p-6">
              <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl border border-blue-400/20 bg-blue-500/10 text-blue-300"><Icon className="h-5 w-5" /></div>
              <h3 className="text-lg font-medium text-white">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-400">{detail}</p>
            </motion.article>
          ))}
        </div>
      </section>
      <footer className="relative z-10 border-t border-slate-800/80 px-5 py-7 text-center text-xs tracking-wide text-slate-600">ONYX · YOUR PERSONAL AI</footer>
    </main>
  );
}
