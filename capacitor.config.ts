import type { CapacitorConfig } from "@capacitor/cli";

/**
 * Android app wrapper for ONYX. The web build in `dist/` is bundled into the
 * APK; Supabase and AI requests go over the network exactly as on the web.
 *
 * appId must stay the same once the app is installed or published, because
 * Android treats a different id as a different app.
 */
const config: CapacitorConfig = {
  appId: "app.onyx.assistant",
  appName: "ONYX",
  webDir: "dist",
  backgroundColor: "#080b12",
  android: {
    // Release builds must not be debuggable over USB/Chrome DevTools.
    webContentsDebuggingEnabled: false,
    allowMixedContent: false,
  },
  plugins: {
    SystemBars: {
      insetsHandling: "native",
      initialViewportFitValueHint: "cover",
      style: "DARK",
    },
  },
};

export default config;
