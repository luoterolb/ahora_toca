import React from "react";
import { categoryDot } from "@/lib/constants";

const TONES = {
  neutral: "bg-muted text-muted-foreground",
  mist: "bg-accent text-accent-foreground",
  soft: "bg-soft text-primary",
  warn: "bg-warn text-warn",
};

export default function Tag({ children, tone = "neutral", dot }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.7rem] font-medium leading-none ${
        TONES[tone] || TONES.neutral
      }`}
    >
      {dot ? <span className={`h-1.5 w-1.5 rounded-full ${categoryDot(dot)}`} /> : null}
      {children}
    </span>
  );
}