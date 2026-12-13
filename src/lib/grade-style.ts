import type { Grade } from "./scoring/types";

export type GradeKey = Grade | "NA";

export const GRADE_STYLE: Record<GradeKey, { hex: string; text: string; bg: string; soft: string; border: string; glow: string; label: string }> = {
  A: { hex: "#22C55E", text: "text-grade-a", bg: "bg-grade-a", soft: "bg-grade-a/15", border: "border-grade-a/40", glow: "0 0 32px #22C55E40", label: "Consistently strong calls" },
  B: { hex: "#A3E635", text: "text-grade-b", bg: "bg-grade-b", soft: "bg-grade-b/15", border: "border-grade-b/40", glow: "0 0 28px #A3E63533", label: "Better than most" },
  C: { hex: "#FACC15", text: "text-grade-c", bg: "bg-grade-c", soft: "bg-grade-c/15", border: "border-grade-c/40", glow: "0 0 24px #FACC152E", label: "Mixed results" },
  D: { hex: "#FB923C", text: "text-grade-d", bg: "bg-grade-d", soft: "bg-grade-d/15", border: "border-grade-d/40", glow: "0 0 24px #FB923C2E", label: "Weak results" },
  F: { hex: "#EF4444", text: "text-grade-f", bg: "bg-grade-f", soft: "bg-grade-f/15", border: "border-grade-f/40", glow: "0 0 36px #EF44444D", label: "Lowest results" },
  NA: { hex: "#737373", text: "text-grade-na", bg: "bg-grade-na", soft: "bg-grade-na/15", border: "border-grade-na/40", glow: "none", label: "Not enough calls yet" },
};

export const gradeKey = (g: Grade | null | undefined): GradeKey => g ?? "NA";
