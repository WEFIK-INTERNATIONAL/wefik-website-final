"use client";

import dynamic from "next/dynamic";

// Loads the chatbot only in the browser, after the page itself.
const ChatbotWidget = dynamic(() => import("./ChatbotWidget"), { ssr: false });

export default function ChatbotLoader() {
  return <ChatbotWidget />;
}
