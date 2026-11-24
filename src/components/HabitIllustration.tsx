import type { HabitCategory } from "@/lib/breathewise-data";

export function HabitIllustration({ category }: { category: HabitCategory }) {
  if (category === "home") {
    return (
      <svg viewBox="0 0 48 48" className="h-11 w-11 shrink-0" aria-hidden="true">
        <circle cx="24" cy="24" r="22" fill="#E8F0E4" />
        <path d="M12 24 L24 13 L36 24" fill="none" stroke="#355E45" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="15" y="23" width="18" height="13" rx="2.5" fill="#FAF7EF" stroke="#355E45" strokeWidth="2" />
        <path d="M21 36 V29 H27 V36" fill="#A8C3A0" stroke="#355E45" strokeWidth="1.8" />
        <circle cx="33" cy="15" r="3" fill="#F3D77A" />
      </svg>
    );
  }
  if (category === "transportation") {
    return (
      <svg viewBox="0 0 48 48" className="h-11 w-11 shrink-0" aria-hidden="true">
        <circle cx="24" cy="24" r="22" fill="#E2F0F4" />
        <circle cx="16" cy="31" r="5" fill="none" stroke="#355E45" strokeWidth="2.2" />
        <circle cx="32" cy="31" r="5" fill="none" stroke="#355E45" strokeWidth="2.2" />
        <path d="M16 31 L22 21 H30 L32 31 M22 21 L19 16 H23" fill="none" stroke="#355E45" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M29 14 C32 11 36 12 36 16 C32 17 29 16 29 14 Z" fill="#A8C3A0" />
      </svg>
    );
  }
  if (category === "neighbourhood") {
    return (
      <svg viewBox="0 0 48 48" className="h-11 w-11 shrink-0" aria-hidden="true">
        <circle cx="24" cy="24" r="22" fill="#F8EBD8" />
        <path d="M24 35 V21" stroke="#355E45" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M24 24 C16 22 14 14 21 13 C25 13 26 19 24 24 Z" fill="#A8C3A0" stroke="#355E45" strokeWidth="1.8" />
        <path d="M24 21 C32 19 34 11 27 11 C23 11 22 17 24 21 Z" fill="#7FB07A" stroke="#355E45" strokeWidth="1.8" />
        <path d="M15 35 Q24 31 33 35" fill="none" stroke="#355E45" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 48 48" className="h-11 w-11 shrink-0" aria-hidden="true">
      <circle cx="24" cy="24" r="22" fill="#F7E4DE" />
      <ellipse cx="24" cy="29" rx="7" ry="6" fill="#E9B6A5" stroke="#355E45" strokeWidth="2" />
      <circle cx="16" cy="21" r="2.8" fill="#E9B6A5" stroke="#355E45" strokeWidth="1.8" />
      <circle cx="21.5" cy="17" r="2.8" fill="#E9B6A5" stroke="#355E45" strokeWidth="1.8" />
      <circle cx="26.5" cy="17" r="2.8" fill="#E9B6A5" stroke="#355E45" strokeWidth="1.8" />
      <circle cx="32" cy="21" r="2.8" fill="#E9B6A5" stroke="#355E45" strokeWidth="1.8" />
    </svg>
  );
}

export function AssistantCloudCharacter({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 56 56" className={className} aria-hidden="true">
      <path
        d="M12 36 C7 36 5 30 9 26 C8 19 16 14 23 17 C27 11 38 12 41 20 C48 21 50 30 45 35 C42 38 16 38 12 36 Z"
        fill="#FAF7EF"
        stroke="#355E45"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path d="M35 14 C38 8 45 7 46 12 C42 15 38 16 35 14 Z" fill="#A8C3A0" stroke="#355E45" strokeWidth="1.8" />
      <circle cx="22" cy="27" r="2.2" fill="#355E45" />
      <circle cx="33" cy="27" r="2.2" fill="#355E45" />
      <path d="M25 31 Q27.5 34 30 31" fill="none" stroke="#355E45" strokeWidth="2" strokeLinecap="round" />
      <circle cx="18" cy="29.5" r="2.2" fill="#E9B6A5" opacity="0.7" />
      <circle cx="37" cy="29.5" r="2.2" fill="#E9B6A5" opacity="0.7" />
    </svg>
  );
}