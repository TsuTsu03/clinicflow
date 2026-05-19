"use client";
import { useState, useEffect, useRef } from "react";
import { colors } from "@/lib/theme";
import { getAIResponse } from "@/lib/utils";

interface Message {
  from: "bot" | "user";
  text: string;
}

const QUICK_REPLIES = ["Book appointment", "Clinic hours", "Doctor wait times"];

const INITIAL_MESSAGE: Message = {
  from: "bot",
  text: "Hi! 👋 I'm your ClinicFlow assistant. Ask me about appointments, clinic hours, or doctor availability.",
};

export default function Chatbot() {
  const [open, setOpen]       = useState(false);
  const [msgs, setMsgs]       = useState<Message[]>([INITIAL_MESSAGE]);
  const [input, setInput]     = useState("");
  const [typing, setTyping]   = useState(false);
  const bottomRef             = useRef<HTMLDivElement>(null);
  const inputRef              = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
      setTimeout(() => inputRef.current?.focus(), 120);
    }
  }, [msgs, open]);

  const send = (text?: string) => {
    const userMsg = (text ?? input).trim();
    if (!userMsg) return;
    setMsgs((m) => [...m, { from: "user", text: userMsg }]);
    setInput("");
    setTyping(true);
    setTimeout(() => {
      setMsgs((m) => [...m, { from: "bot", text: getAIResponse(userMsg) }]);
      setTyping(false);
    }, 700 + Math.random() * 400);
  };

  const canSend = input.trim().length > 0;

  return (
    <div style={{ position: "fixed", bottom: 24, right: 24, zIndex: 1000 }}>
      {/* Chat panel */}
      {open && (
        <div
          className="page-enter"
          style={{
            position: "absolute",
            bottom: 68,
            right: 0,
            width: 340,
            background: colors.card,
            borderRadius: 18,
            border: `1px solid ${colors.border}`,
            boxShadow: "0 20px 60px rgba(15,23,42,0.20)",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/* Header */}
          <div
            style={{
              background: `linear-gradient(120deg, ${colors.primary}, #6D28D9)`,
              padding: "14px 18px",
              display: "flex",
              gap: 10,
              alignItems: "center",
            }}
          >
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: "50%",
                background: "rgba(255,255,255,0.15)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 18,
                flexShrink: 0,
              }}
            >
              🤖
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ color: "#fff", fontWeight: 800, fontSize: 13 }}>ClinicFlow AI</div>
              <div
                style={{
                  color: "rgba(255,255,255,0.75)",
                  fontSize: 11,
                  display: "flex",
                  alignItems: "center",
                  gap: 5,
                }}
              >
                <span
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    background: "#4ade80",
                    display: "inline-block",
                  }}
                />
                Always Online
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              style={{
                background: "rgba(255,255,255,0.15)",
                border: "none",
                color: "#fff",
                cursor: "pointer",
                fontSize: 14,
                width: 28,
                height: 28,
                borderRadius: 8,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "background 0.12s",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.25)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.15)";
              }}
            >
              ✕
            </button>
          </div>

          {/* Messages */}
          <div
            style={{
              flex: 1,
              overflowY: "auto",
              padding: "14px 14px 6px",
              maxHeight: 300,
              minHeight: 180,
              display: "flex",
              flexDirection: "column",
              gap: 10,
            }}
          >
            {msgs.map((m, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  justifyContent: m.from === "user" ? "flex-end" : "flex-start",
                }}
              >
                <div
                  style={{
                    maxWidth: "82%",
                    padding: "9px 13px",
                    borderRadius:
                      m.from === "user"
                        ? "14px 14px 4px 14px"
                        : "14px 14px 14px 4px",
                    background: m.from === "user" ? colors.primary : colors.bg,
                    color: m.from === "user" ? "#fff" : colors.dark,
                    fontSize: 12,
                    lineHeight: 1.65,
                    fontWeight: 500,
                    border: m.from === "bot" ? `1px solid ${colors.border}` : "none",
                  }}
                >
                  {m.text}
                </div>
              </div>
            ))}
            {typing && (
              <div style={{ display: "flex" }}>
                <div
                  style={{
                    background: colors.bg,
                    border: `1px solid ${colors.border}`,
                    borderRadius: "14px 14px 14px 4px",
                    padding: "10px 16px",
                    display: "flex",
                    gap: 4,
                    alignItems: "center",
                  }}
                >
                  {[0, 1, 2].map((dot) => (
                    <div
                      key={dot}
                      style={{
                        width: 6,
                        height: 6,
                        borderRadius: "50%",
                        background: colors.muted,
                        animation: `blink 1.2s ${dot * 0.2}s infinite`,
                      }}
                    />
                  ))}
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Quick Replies */}
          <div
            style={{
              padding: "8px 14px",
              display: "flex",
              gap: 6,
              flexWrap: "wrap",
              borderTop: `1px solid ${colors.borderLight}`,
            }}
          >
            {QUICK_REPLIES.map((q) => (
              <button
                key={q}
                onClick={() => send(q)}
                style={{
                  padding: "5px 10px",
                  borderRadius: 20,
                  fontSize: 11,
                  fontWeight: 600,
                  background: colors.primaryLight,
                  color: colors.primary,
                  border: `1px solid ${colors.primary}25`,
                  cursor: "pointer",
                  transition: "background 0.12s",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.background = `${colors.primary}18`;
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.background = colors.primaryLight;
                }}
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input */}
          <div
            style={{
              padding: "10px 14px 14px",
              display: "flex",
              gap: 8,
              borderTop: `1px solid ${colors.borderLight}`,
            }}
          >
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
              placeholder="Ask me anything…"
              style={{
                flex: 1,
                border: `1px solid ${colors.border}`,
                borderRadius: 10,
                padding: "9px 13px",
                fontSize: 12,
                outline: "none",
                background: colors.bg,
                color: colors.dark,
                fontFamily: "inherit",
                transition: "border-color 0.15s",
              }}
              onFocus={(e) => {
                e.currentTarget.style.borderColor = colors.primary;
              }}
              onBlur={(e) => {
                e.currentTarget.style.borderColor = colors.border;
              }}
            />
            <button
              onClick={() => send()}
              disabled={!canSend}
              style={{
                width: 38,
                height: 38,
                borderRadius: 10,
                background: canSend ? colors.primary : colors.borderLight,
                color: canSend ? "#fff" : colors.muted,
                border: "none",
                cursor: canSend ? "pointer" : "not-allowed",
                fontSize: 15,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "background 0.15s, transform 0.1s",
                flexShrink: 0,
              }}
              onMouseEnter={(e) => {
                if (canSend)
                  (e.currentTarget as HTMLButtonElement).style.transform = "translateY(-1px)";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.transform = "none";
              }}
            >
              ↑
            </button>
          </div>
        </div>
      )}

      {/* Toggle Button */}
      <button
        onClick={() => setOpen(!open)}
        title={open ? "Close chat" : "Open ClinicFlow AI"}
        style={{
          width: 52,
          height: 52,
          borderRadius: "50%",
          background: open ? colors.slate : colors.primary,
          color: "#fff",
          border: "none",
          cursor: "pointer",
          fontSize: 20,
          boxShadow: open
            ? "0 4px 16px rgba(71,85,105,0.35)"
            : "0 4px 20px rgba(37,99,235,0.40)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transition: "background 0.2s, box-shadow 0.2s, transform 0.15s",
        }}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLButtonElement).style.transform = "scale(1.06)";
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLButtonElement).style.transform = "none";
        }}
      >
        {open ? "✕" : "💬"}
      </button>
    </div>
  );
}
