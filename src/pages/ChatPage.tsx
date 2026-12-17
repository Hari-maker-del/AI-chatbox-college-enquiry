import { useNavigate } from "react-router-dom";
import ChatInterface from "@/components/ChatInterface";
import { isNativeApp } from "@/lib/platform";

export default function ChatPage() {
  const navigate = useNavigate();
  // In the Android app the chat is the home screen, so there is nothing to go back to.
  return <ChatInterface onBack={isNativeApp ? undefined : () => navigate("/")} />;
}
