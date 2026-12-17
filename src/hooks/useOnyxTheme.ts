import { useEffect } from "react";

/**
 * Applies the dark ONYX theme to <html> while an ONYX screen is mounted.
 * Scoped to ONYX routes so the legacy /college and /admin screens keep
 * their original light theme. Applying it to <html> (rather than a wrapper
 * div) also themes portalled UI such as toasts, dialogs and popovers.
 */
export function useOnyxTheme() {
  useEffect(() => {
    const root = document.documentElement;
    const hadDark = root.classList.contains("dark");
    root.classList.add("dark");
    root.style.colorScheme = "dark";
    return () => {
      if (!hadDark) root.classList.remove("dark");
      root.style.colorScheme = "";
    };
  }, []);
}
