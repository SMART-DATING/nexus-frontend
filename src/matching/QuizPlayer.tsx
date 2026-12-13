import { useState, useRef, useEffect } from "react";
import { ArrowRight, ArrowLeft, Check, LockKeyhole } from "lucide-react";
import { api } from "../shared/api";
import { WaveGuide } from "../shared/WaveGuide";
export type QuizResult = {
  quiz: {
    id: string;
    title: string;
    description: string;
    questions: { id: string; text: string; options: string[] }[];
  };
  answers: Record<string, number>;
  completedAt: string | null;
};
export function QuizPlayer({
  result,
  onCancel,
  onSaved,
}: {
  result: QuizResult;
  onCancel: () => void;
  onSaved: (result: QuizResult) => Promise<void>;
}) {
  const { quiz } = result;
  const [step, setStep] = useState(() =>
    Math.max(
      0,
      quiz.questions.findIndex((q) => result.answers[q.id] === undefined),
    ),
  );
  const [answers, setAnswers] = useState(result.answers);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const question = quiz.questions[step];
  const last = step === quiz.questions.length - 1;
  useEffect(() => {
    heading.current?.focus();
  }, [step]);
  async function advance() {
    if (!last) {
      setStep(step + 1);
      return;
    }
    setBusy(true);
    setError("");
    try {
      await api("/quizzes/me/" + quiz.id, "PUT", { answers });
      await onSaved({
        ...result,
        answers,
        completedAt: new Date().toISOString(),
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Не удалось сохранить тест");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="quiz-player" aria-label={quiz.title}>
      <div className="quiz-row">
        <span>{quiz.title}</span>
        <small>
          Вопрос {step + 1} из {quiz.questions.length}
        </small>
      </div>
      <div className="quiz-progress" aria-hidden="true">
        {quiz.questions.map((q, i) => (
          <i key={q.id} className={i < step ? "filled" : ""} />
        ))}
      </div>
      <div key={question.id} className="quiz-question">
        <WaveGuide
          compact
          activity={
            quiz.id === "social"
              ? "chat"
              : quiz.id === "rhythm"
                ? "nature"
                : "music"
          }
        >
          <h2 ref={heading} tabIndex={-1}>
            {question.text}
          </h2>
        </WaveGuide>
        <div
          className="quiz-answers"
          role="group"
          aria-label="Выбери один вариант"
        >
          {question.options.map((label, i) => (
            <button
              type="button"
              disabled={busy}
              key={label}
              aria-pressed={answers[question.id] === i}
              onClick={() => setAnswers({ ...answers, [question.id]: i })}
            >
              <span aria-hidden="true">
                {answers[question.id] === i ? <Check size={18} /> : i + 1}
              </span>
              {label}
            </button>
          ))}
        </div>
      </div>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <div className="quiz-row">
        <button
          type="button"
          className="text-button"
          disabled={busy}
          onClick={() => (step ? setStep(step - 1) : onCancel())}
        >
          <ArrowLeft size={17} />
          {step ? "Назад" : "К тестам"}
        </button>
        <button
          type="button"
          className="primary"
          disabled={busy || answers[question.id] === undefined}
          onClick={advance}
        >
          {busy ? "Сохраняем…" : last ? "Сохранить ответы" : "Дальше"}
          <ArrowRight size={17} />
        </button>
      </div>
      <small>
        <LockKeyhole size={14} /> В анкетах видна только доля совпавших ответов.
      </small>
    </section>
  );
}
