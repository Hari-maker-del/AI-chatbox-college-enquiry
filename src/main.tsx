import { createRoot } from "react-dom/client";
import "./index.css";
import { isNativeApp } from "./lib/platform";

const root = createRoot(document.getElementById("root")!);

// Without these build-time values the Supabase client cannot start. Show a
// clear message instead of a blank screen (matters most in the Android app,
// where there is no developer console to look at).
const configured = Boolean(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY);

if (!configured) {
  root.render(
    <main className="dark flex min-h-[100dvh] items-center justify-center bg-[#080b12] p-6 text-slate-100">
      <div className="max-w-sm text-center">
        <p className="text-sm font-semibold tracking-[0.22em]">ONYX</p>
        <h1 className="mt-4 text-xl font-semibold">ONYX isn't configured yet</h1>
        <p className="mt-2 text-sm leading-6 text-slate-400">
          This build is missing its Supabase settings (VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY). Add them and
          build again.
        </p>
      </div>
    </main>,
  );
} else {
  void import("./App.tsx").then(({ default: App }) => root.render(<App />));
}

// Service worker makes the website installable on phones. Production web
// builds only: never in the Vite dev server or inside the Android app, which
// already has its files on the device.
if (import.meta.env.PROD && !isNativeApp && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch((err) => console.error("Service worker registration failed:", err));
  });
}
