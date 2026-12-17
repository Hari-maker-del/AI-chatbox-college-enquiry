import { useEffect } from "react";
import { App as CapacitorApp } from "@capacitor/app";
import { isNativeApp } from "@/lib/platform";

/**
 * Android hardware/gesture Back: go back inside ONYX when possible,
 * otherwise leave the app (the standard Android behaviour).
 */
export default function AndroidBackButton() {
  useEffect(() => {
    if (!isNativeApp) return;
    let remove: (() => void) | undefined;
    let cancelled = false;

    const unavailable = (err: unknown) => console.warn("Android back button handler unavailable:", err);
    try {
      CapacitorApp.addListener("backButton", ({ canGoBack }) => {
        if (canGoBack) window.history.back();
        else void CapacitorApp.exitApp();
      })
        .then((handle) => {
          if (cancelled) void handle.remove();
          else remove = () => void handle.remove();
        })
        .catch(unavailable);
    } catch (err) {
      unavailable(err);
    }

    return () => {
      cancelled = true;
      remove?.();
    };
  }, []);
  return null;
}
