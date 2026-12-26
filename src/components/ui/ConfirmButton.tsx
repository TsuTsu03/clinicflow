"use client";
import { useState } from "react";

interface ConfirmButtonProps {
  label: string;
  question: string;
  className?: string;
  onConfirm: () => void;
}

/** Asks once more in place, instead of opening a dialog. Moving focus away takes the question back. */
export default function ConfirmButton({ label, question, className = "button", onConfirm }: ConfirmButtonProps) {
  const [asking, setAsking] = useState(false);
  return (
    <button
      type="button"
      className={asking ? "button danger" : className}
      onBlur={() => setAsking(false)}
      onClick={() => {
        setAsking(!asking);
        if (asking) onConfirm();
      }}
    >
      {asking ? question : label}
    </button>
  );
}
