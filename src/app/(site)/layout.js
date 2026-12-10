import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SmoothScroll from "@/components/ui/SmoothScroll";
import ChatbotLoader from "@/components/chatbot/ChatbotLoader";
import { isChatbotAvailable } from "@/lib/ai/providers";

export default function SiteLayout({ children }) {
  // Shown whenever an AI key (Mercury, Groq, Gemini, DeepSeek or
  // OpenRouter) is set in Vercel; see isChatbotAvailable for the off switches.
  const showChatbot = isChatbotAvailable();
  return (
    <SmoothScroll>
      <Navbar />
      {children}
      <Footer />
      {showChatbot && <ChatbotLoader />}
    </SmoothScroll>
  );
}
