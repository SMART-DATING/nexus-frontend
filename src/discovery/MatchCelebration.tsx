import { createPortal } from "react-dom";
import { useEffect, useRef } from "react";
import { Heart, MessageCircle } from "lucide-react";
import { value, type Profile, type Match } from "../shared/api";
import { ProfileAvatar as Avatar } from "../profile/ProfileAvatar";
export function MatchCelebration({
  match,
  me,
  onClose,
  onOpen,
}: {
  match: Match;
  me: Profile;
  onClose: () => void;
  onOpen: () => void;
}) {
  const dialog = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const previous = document.activeElement as HTMLElement | null;
    const element = dialog.current;
    element?.querySelector<HTMLButtonElement>("button")?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      if (previous?.isConnected) previous.focus();
    };
  }, []);
  return createPortal(
    <div
      className="match-celebration"
      role="dialog"
      aria-modal="true"
      aria-labelledby="match-celebration-title"
      tabIndex={-1}
      ref={dialog}
      onKeyDown={(e) => {
        if (e.key === "Escape") onClose();
        if (e.key === "Tab") {
          const buttons = Array.from(
            dialog.current?.querySelectorAll<HTMLButtonElement>("button") ?? [],
          );
          const first = buttons[0],
            last = buttons[buttons.length - 1];
          if (
            e.shiftKey &&
            (document.activeElement === first ||
              document.activeElement === dialog.current)
          ) {
            e.preventDefault();
            last?.focus();
          }
          if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first?.focus();
          }
        }
      }}
    >
      <div className="celebration-card">
        <div className="celebration-icon">
          <Avatar profile={me} large />
          <Heart size={32} />
          <Avatar profile={match.user} large />
        </div>
        <span className="eyebrow">ВАША ВОЛНА СОВПАЛА</span>
        <h2 id="match-celebration-title">Это взаимно!</h2>
        <p>
          Вы и {value(match.user, "display_name")} понравились друг другу. Самое
          время начать разговор.
        </p>
        <div className="celebration-actions">
          <button className="primary" onClick={onOpen}>
            <MessageCircle size={18} />
            Начать разговор
          </button>
          <button className="outline" onClick={onClose}>
            Продолжить знакомства
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
