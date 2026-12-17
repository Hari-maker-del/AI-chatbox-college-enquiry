import { useNavigate } from "react-router-dom";
import ChatInterface from "@/components/ChatInterface";

export default function ChatPage() {
  const navigate = useNavigate();
  return <ChatInterface onBack={() => navigate("/")} />;
}
