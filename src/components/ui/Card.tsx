"use client";
import { CSSProperties, ReactNode } from "react";
import { colors } from "@/lib/theme";

interface CardProps {
  children: ReactNode;
  style?: CSSProperties;
  onClick?: () => void;
  hover?: boolean;
}

export default function Card({ children, style = {}, onClick, hover }: CardProps) {
  const isClickable = !!(onClick || hover);

  return (
    <div
      onClick={onClick}
      className={isClickable ? "card-hover" : ""}
      style={{
        background: colors.card,
        borderRadius: 14,
        border: `1px solid ${colors.border}`,
        boxShadow: "0 1px 3px rgba(15,23,42,0.06), 0 1px 2px rgba(15,23,42,0.04)",
        padding: 20,
        cursor: onClick ? "pointer" : "default",
        ...style,
      }}
    >
      {children}
    </div>
  );
}
