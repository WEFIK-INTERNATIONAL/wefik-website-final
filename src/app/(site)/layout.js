import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SmoothScroll from "@/components/ui/SmoothScroll";
import { RevealObserver } from "@/components/studio/Effects";
import ChatbotLoader from "@/components/chatbot/ChatbotLoader";
import { isChatbotAvailable } from "@/lib/ai/providers";
import { ShellText } from "@/i18n/shell";
import LangSuggest from "@/i18n/LangSuggest";

export default function SiteLayout({ children }) {
  // Shown whenever an AI key (Mercury, Groq, Gemini, DeepSeek or
  // OpenRouter) is set in Vercel; see isChatbotAvailable for the off switches.
  const showChatbot = isChatbotAvailable();
  return (
    <SmoothScroll>
      {/* Keyboard users: hidden until focused, jumps past the navigation. */}
      <a
        href="#main"
        className="bg-accent text-bg-primary sr-only z-[10001] rounded-full px-5 py-3 font-bold focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
      >
        <ShellText k="skip" en="Skip to content" />
      </a>
      <RevealObserver />
      <Navbar />
      {children}
      <Footer />
      <LangSuggest />
      {showChatbot && <ChatbotLoader />}
    </SmoothScroll>
  );
}
