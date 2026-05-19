import { CHATBOT_RESPONSES } from "./data";

export function getAIResponse(msg: string): string {
  const m = msg.toLowerCase();
  if (m.includes("hour") || m.includes("open") || m.includes("close")) return CHATBOT_RESPONSES.hours;
  if (m.includes("book") || m.includes("appointment") || m.includes("schedule")) return CHATBOT_RESPONSES.book;
  if (m.includes("doctor") || m.includes("specialist") || m.includes("physician")) return CHATBOT_RESPONSES.doctors;
  if (m.includes("wait") || m.includes("queue") || m.includes("how long")) return CHATBOT_RESPONSES.wait;
  if (m.includes("cancel") || m.includes("reschedule")) return CHATBOT_RESPONSES.cancel;
  if (m.includes("record") || m.includes("history") || m.includes("prescription")) return CHATBOT_RESPONSES.records;
  return CHATBOT_RESPONSES.default;
}

export function formatTime(date: Date): string {
  return date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
}
