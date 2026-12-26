"use client";
import { type FormEvent, useState } from "react";
import Icon from "@/components/ui/Icon";
import { answer, EXAMPLES } from "@/lib/assistant";
import { useClinic } from "@/store/ClinicProvider";

export default function Helper() {
  const { view, now } = useClinic();
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [asked, setAsked] = useState<{ question: string; answer: string }[]>([]);

  const ask = (text: string) => {
    if (!text.trim()) return;
    setAsked((all) => [...all, { question: text, answer: answer(text, view, now) }]);
    setQuestion("");
  };

  return (
    <div className="helper" onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      <button type="button" className="button" aria-expanded={open} aria-controls="helper" onClick={() => setOpen(!open)}>
        <Icon name="help" />
        Quick answers
      </button>
      {open && (
        <section id="helper" className="panel" aria-labelledby="helper-title">
          <h2 id="helper-title">Quick answers</h2>
          <p className="hint">Fixed rules that read the live schedule. This is not AI and not medical advice.</p>
          <dl aria-live="polite">
            {asked.map((a, i) => (
              <div key={i}>
                <dt>{a.question}</dt>
                <dd>{a.answer}</dd>
              </div>
            ))}
          </dl>
          <div className="actions">
            {EXAMPLES.map((e) => (
              <button key={e} type="button" className="link-button" onClick={() => ask(e)}>
                {e}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e: FormEvent) => {
              e.preventDefault();
              ask(question);
            }}
          >
            <label>
              Your question
              <input value={question} onChange={(e) => setQuestion(e.target.value)} maxLength={200} autoComplete="off" />
            </label>
            <button type="submit" className="button primary">
              Ask
            </button>
          </form>
        </section>
      )}
    </div>
  );
}
