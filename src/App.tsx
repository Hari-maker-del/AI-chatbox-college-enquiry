import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import OnyxHome from "./pages/OnyxHome";
import ChatPage from "./pages/ChatPage";
import LegacyCollege from "./pages/LegacyCollege";
import Auth from "./pages/Auth";
import Admin from "./pages/Admin";
import NotFound from "./pages/NotFound";
import RequireAuth from "./components/onyx/RequireAuth";
import AndroidBackButton from "./components/onyx/AndroidBackButton";
import { isNativeApp } from "./lib/platform";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <AndroidBackButton />
          <Routes>
            {/* The Android app opens straight into the assistant, like a native chat app. */}
            <Route path="/" element={isNativeApp ? <Navigate to="/chat" replace /> : <OnyxHome />} />
            <Route path="/chat" element={<RequireAuth><ChatPage /></RequireAuth>} />
            <Route path="/college" element={<LegacyCollege />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
