import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const chatScript = [
  { sender: "system", text: "Payment received • Order #AG-28419" },
  { sender: "bot", text: "Hi Rahul 👋 Thanks for your purchase! I can help you get started right away." },
  { sender: "bot", text: "Would you like a quick onboarding call or a step-by-step WhatsApp walkthrough?" },
  { sender: "lead", text: "Let's do WhatsApp walkthrough." },
  { sender: "bot", text: "Perfect! I've sent the guide and set up your workspace. Ready to invite teammates?" },
];

export const LiveChatPreview = () => {
  const [phase, setPhase] = useState<"paying" | "paid" | "chatting">("paying");
  const [progress, setProgress] = useState(0);
  const [liveMsgs, setLiveMsgs] = useState<typeof chatScript>([]);
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const cancelled = useRef(false);

  const delay = (ms: number) => new Promise((res) => setTimeout(res, ms));

  useEffect(() => {
    cancelled.current = false;
    startCycle();
    return () => {
      cancelled.current = true;
    };
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [liveMsgs, typing]);

  const runScript = async () => {
    for (let i = 0; i < chatScript.length; i++) {
      if (cancelled.current) return;
      const item = chatScript[i];
      if (item.sender !== "system") {
        setTyping(true);
        const ms = Math.min(1600, 300 + item.text.length * 25);
        await delay(ms);
        if (cancelled.current) return;
        setTyping(false);
      } else {
        await delay(400);
      }
      setLiveMsgs((prev) => [...prev, item]);
      await delay(250);
    }
  };

  const startCycle = async () => {
    while (!cancelled.current) {
      setProgress(0);
      setPhase("paying");
      setLiveMsgs([]);
      setTyping(false);

      for (let i = 0; i <= 85; i += 5) {
        if (cancelled.current) break;
        setProgress(i);
        await delay(60);
      }

      if (cancelled.current) break;
      setPhase("paid");
      setProgress(100);
      await delay(800);

      if (cancelled.current) break;
      setPhase("chatting");
      await runScript();

      if (cancelled.current) break;
      await delay(2000);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6 }}
      className="lg:pl-10"
    >
      <Card className="shadow-xl">
        <CardContent className="p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-success to-emerald-400" />
            <div>
              <p className="text-sm text-muted-foreground">Live preview</p>
              <p className="font-semibold">AI Sales Assistant</p>
            </div>
          </div>

          <div className="mb-3">
            <div className="text-xs text-muted-foreground mb-1">Payment</div>
            <div className="w-full h-2 rounded-full bg-muted overflow-hidden">
              <motion.div
                animate={{ width: `${progress}%` }}
                transition={{ ease: "easeOut", duration: 0.3 }}
                className={phase === "paid" || phase === "chatting" ? "h-full bg-success" : "h-full bg-primary"}
              />
            </div>
            <div className="flex items-center gap-2 mt-2 text-xs">
              <AnimatePresence initial={false}>
                {phase === "paying" && (
                  <motion.span key="paying" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    Processing…
                  </motion.span>
                )}
                {phase !== "paying" && (
                  <motion.span
                    key="done"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="inline-flex items-center gap-1 text-success"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Paid • Receipt sent
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div ref={scrollRef} className="bg-muted/50 rounded-xl border h-72 overflow-y-auto p-4">
            {liveMsgs.map((m, idx) => {
              if (m.sender === "system") {
                return (
                  <motion.div key={idx} className="mb-3 text-center">
                    <span className="inline-flex items-center gap-2 text-xs px-3 py-1 rounded-full bg-background border text-muted-foreground">
                      <CheckCircle2 className="w-3.5 h-3.5 text-success" /> {m.text}
                    </span>
                  </motion.div>
                );
              }
              const isBot = m.sender === "bot";
              return (
                <motion.div
                  key={idx}
                  className={isBot ? "mb-3 text-left" : "mb-3 text-right"}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <span
                    className={
                      isBot
                        ? "inline-block px-4 py-2 rounded-2xl bg-primary/10 text-primary"
                        : "inline-block px-4 py-2 rounded-2xl bg-success/10 text-success"
                    }
                  >
                    {m.text}
                  </span>
                </motion.div>
              );
            })}

            <AnimatePresence>
              {typing && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="mb-1 text-left"
                >
                  <span className="inline-flex items-center gap-1 px-3 py-2 rounded-2xl bg-primary/10 text-primary text-sm">
                    <span className="relative inline-flex w-6 justify-between">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" />
                      <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce [animation-delay:120ms]" />
                      <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce [animation-delay:240ms]" />
                    </span>
                    typing…
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};
