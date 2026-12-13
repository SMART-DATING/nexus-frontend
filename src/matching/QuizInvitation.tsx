import { useState } from "react";
import { createPortal } from "react-dom";
import { X, ArrowRight, Sparkles } from "lucide-react";
import { Dialog } from "../shared/Dialog";
import { QuizLibrary } from "./QuizLibrary";
import type { useQuizReminder } from "./useQuizReminder";

export function QuizInvitation({
  reminder,
  inline,
  onSaved,
}: {
  inline?: boolean;
  reminder: ReturnType<typeof useQuizReminder>;
  onSaved: () => Promise<unknown>;
}) {
  const [playing, setPlaying] = useState<string>();
  if (playing)
    return (
      <Dialog
        title="Тесты для подбора"
        className="quiz-dialog"
        onClose={() => {
          setPlaying(undefined);
          reminder.dismiss();
        }}
      >
        <QuizLibrary startId={playing} onSaved={onSaved} />
      </Dialog>
    );
  if (!reminder.pending) return null;
  const card = (
    <aside aria-label="Приглашение пройти тест" className="quiz-invite">
      <button
        className="icon-button"
        aria-label="Отложить тест на 10 минут"
        onClick={reminder.dismiss}
      >
        <X size={18} />
      </button>
      <small>
        <Sparkles size={16} /> Для подбора · 10 вопросов
      </small>
      <strong>{reminder.title}</strong>
      <p>Узнай, сколько ответов совпадёт у тебя и других участников.</p>
      <button
        className="primary"
        onClick={() => {
          setPlaying(reminder.id);
          reminder.dismiss();
        }}
      >
        Пройти тест <ArrowRight size={17} />
      </button>
    </aside>
  );
  return inline ? card : createPortal(card, document.body);
}
