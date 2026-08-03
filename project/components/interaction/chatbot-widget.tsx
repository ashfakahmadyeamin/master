"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, X, Send, Bot } from "lucide-react";

type Message = {
  role: "user" | "assistant";
  content: string;
};

// Context-aware FAQ responses — trained on site content
const FAQ_RESPONSES: { keywords: string[]; response: string }[] = [
  {
    keywords: ["hour", "open", "time", "when"],
    response: "We're open Friday 12pm-8pm, Saturday 12pm-8pm, and Sunday 12pm-6pm. We're closed Monday-Thursday.",
  },
  {
    keywords: ["address", "where", "location", "find"],
    response: "We're located at 33 E 7th St, New York, NY 10003, in the East Village. Check our Visit page for a map and directions!",
  },
  {
    keywords: ["cash", "pay", "card", "credit", "payment"],
    response: "We're cash only — no cards accepted. There are ATMs nearby on Avenue A and 1st Avenue.",
  },
  {
    keywords: ["borshcht", "borscht", "soup"],
    response: "Our borshcht is a classic Ukrainian beet soup, made fresh daily — $6 a bowl. It's one of our most loved dishes!",
  },
  {
    keywords: ["varenyky", "dumpling", "pierogi"],
    response: "We have potato & cheese varenyky (6/$10, 12/$18), potato (6/$8, 12/$16), and meat varenyky (6/$15, 12/$28). All handmade!",
  },
  {
    keywords: ["vegetarian", "vegan", "meatless"],
    response: "Yes! We have vegetarian options: potato varenyky, deruny (potato pancakes), banosh, stuffed peppers, and our soups. Ask our staff for recommendations.",
  },
  {
    keywords: ["gluten", "allergy", "allergen"],
    response: "Many of our dishes are naturally gluten-free (borshcht, holubtsi, banosh). Please let our staff know about any allergies and we'll help you choose safely.",
  },
  {
    keywords: ["catering", "event", "party", "large", "group"],
    response: "For catering or large group inquiries, please email us at hello@streecha.example.com or call +1-212-555-0123. We'd love to help with your event!",
  },
  {
    keywords: ["story", "history", "about", "who"],
    response: "Стріча means 'a meeting' in Ukrainian. We're a church-basement kitchen run by volunteers who cook the food of their homeland with love. Every dish is made by hand, just like at home.",
  },
  {
    keywords: ["price", "cost", "expensive", "cheap", "budget"],
    response: "Our dishes range from $3-$18. Most meals cost $10-20 per person. We're proud to offer generous portions of homemade Ukrainian food at affordable prices.",
  },
  {
    keywords: ["order", "delivery", "takeout", "pickup"],
    response: "You can place an order through our website — just browse the menu and add items to your cart! Pickup is available during our opening hours (Fri-Sun).",
  },
  {
    keywords: ["hello", "hi", "hey", "greet"],
    response: "Hello! Welcome to Streecha Ukrainian Kitchen. How can I help you today? Ask me about our menu, hours, location, or anything else!",
  },
];

function findResponse(input: string): string {
  const lower = input.toLowerCase();
  let bestMatch: { keywords: string[]; response: string } | null = null;
  let bestScore = 0;

  for (const faq of FAQ_RESPONSES) {
    const score = faq.keywords.reduce((acc, kw) => (lower.includes(kw) ? acc + 1 : acc), 0);
    if (score > bestScore) {
      bestScore = score;
      bestMatch = faq;
    }
  }

  if (bestMatch && bestScore > 0) return bestMatch.response;
  return "I'd love to help with that! For specific questions, you can email hello@streecha.example.com or call +1-212-555-0123. You can also check our Menu and Visit pages for more info.";
}

export function ChatbotWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: "Hi! I'm Streecha's virtual assistant. Ask me about our menu, hours, location, or anything else!" },
  ]);
  const [input, setInput] = useState("");
  const [sessionId] = useState(() => `chat_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg: Message = { role: "user", content: input };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");

    // Get response
    const response = findResponse(input);
    const assistantMsg: Message = { role: "assistant", content: response };
    setMessages((prev) => [...prev, assistantMsg]);

    // Save to chat session (fire and forget)
    try {
      await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, role: "user", content: input }),
      });
      await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, role: "assistant", content: response }),
      });
    } catch {
      // Silent fail — chat still works
    }
  };

  return (
    <>
      {/* Floating button */}
      <motion.button
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 1, type: "spring", stiffness: 260, damping: 20 }}
        onClick={() => setOpen(!open)}
        className="fixed bottom-6 right-6 z-[1000] flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-premium-lg transition-transform hover:scale-105"
        aria-label="Open chat"
      >
        <AnimatePresence mode="wait">
          {open ? (
            <motion.div key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>
              <X className="h-6 w-6" />
            </motion.div>
          ) : (
            <motion.div key="chat" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }}>
              <MessageCircle className="h-6 w-6" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>

      {/* Chat panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-24 right-6 z-[1000] flex h-[480px] w-[360px] max-w-[calc(100vw-3rem)] flex-col overflow-hidden rounded-lg border border-border bg-card shadow-premium-lg"
          >
            {/* Header */}
            <div className="flex items-center gap-3 border-b border-border bg-primary px-4 py-3 text-primary-foreground">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary/20">
                <Bot className="h-4 w-4 text-secondary" />
              </div>
              <div>
                <p className="font-display text-sm font-semibold">Streecha Assistant</p>
                <p className="text-xs opacity-70">Ask me anything!</p>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={
                    msg.role === "user"
                      ? "flex justify-end"
                      : "flex justify-start"
                  }
                >
                  <div
                    className={
                      msg.role === "user"
                        ? "max-w-[80%] rounded-lg rounded-br-sm bg-primary px-3 py-2 text-sm text-primary-foreground"
                        : "max-w-[80%] rounded-lg rounded-bl-sm bg-muted px-3 py-2 text-sm text-foreground"
                    }
                  >
                    {msg.content}
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="border-t border-border p-3">
              <div className="flex items-center gap-2">
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSend()}
                  placeholder="Type a message..."
                  className="h-10 flex-1 rounded-md border border-border bg-background px-3 text-sm focus:border-secondary focus:outline-none"
                />
                <button
                  onClick={handleSend}
                  className="flex h-10 w-10 items-center justify-center rounded-md bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
