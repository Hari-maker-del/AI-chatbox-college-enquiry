import { Capacitor } from "@capacitor/core";

/** True when ONYX runs inside the installed Android app (Capacitor), not a browser. */
export const isNativeApp = Capacitor.isNativePlatform();
