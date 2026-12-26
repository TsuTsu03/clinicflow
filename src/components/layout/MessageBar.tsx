"use client";
import Icon from "@/components/ui/Icon";
import { useClinic } from "@/store/ClinicProvider";

/** Says what the last action did. Stays until dismissed, so nobody has to read against a timer. */
export default function MessageBar() {
  const { message, setMessage } = useClinic();
  return (
    <div className="message-area" role="status">
      {message && (
        <div className={`message ${message.tone}`}>
          <Icon name={message.tone === "ok" ? "check" : "close"} />
          <p>{message.text}</p>
          <button type="button" className="icon-button" aria-label="Dismiss message" onClick={() => setMessage(null)}>
            <Icon name="close" />
          </button>
        </div>
      )}
    </div>
  );
}
