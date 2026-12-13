import { useState, useEffect } from "react";
import {
  ArrowRight,
  Check,
  Headphones,
  MessagesSquare,
  Sun,
} from "lucide-react";
import { api } from "../shared/api";
import { QuizPlayer, type QuizResult } from "./QuizPlayer";

export function QuizLibrary({
  onSaved,
  startId,
}: {
  onSaved: () => Promise<unknown>;
  startId?: string;
}) {
  const [items, setItems] = useState<QuizResult[]>([]);
  const [active, setActive] = useState<QuizResult | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [saved, setSaved] = useState("");
  useEffect(() => {
    let alive = true;
    setError("");
    api<QuizResult[]>("/quizzes/me")
      .then((data) => {
        if (!alive) return;
        setItems(data);
        if (startId)
          setActive(
            data.find((r) => r.quiz.id === startId && !r.completedAt) ?? null,
          );
      })
      .catch((e) => {
        if (alive) setError(e.message);
      });
    return () => {
      alive = false;
    };
  }, [attempt, startId]);
  if (error)
    return (
      <p role="alert" className="error">
        {error}
        <button onClick={() => setAttempt(attempt + 1)}>Повторить</button>
      </p>
    );
  if (!items.length) return <p role="status">Загружаем тесты…</p>;
  if (active)
    return (
      <QuizPlayer
        result={active}
        onCancel={() => setActive(null)}
        onSaved={async (result) => {
          await onSaved();
          setItems(
            items.map((item) =>
              item.quiz.id === result.quiz.id ? result : item,
            ),
          );
          setSaved(result.quiz.title);
          setActive(null);
        }}
      />
    );
  const done = items.filter((item) => item.completedAt).length;
  return (
    <section className="quiz-library" aria-label="Тесты для подбора">
      <div className="quiz-row">
        <h2>Короткие тесты</h2>
        <small>
          Пройдено {done} из {items.length}
        </small>
      </div>
      <p>
        Тесты можно пропустить. Процент появится, когда вы оба пройдёте один и
        тот же тест.
      </p>
      {saved && (
        <p role="status" className="quiz-saved">
          <Check size={17} />«{saved}» пройден. Ответы учтены в подборе.
        </p>
      )}
      <div className="quiz-list">
        {items.map((item) => {
          const { quiz, completedAt } = item;
          const Icon =
            quiz.id === "social"
              ? MessagesSquare
              : quiz.id === "rhythm"
                ? Sun
                : Headphones;
          return (
            <button
              key={quiz.id}
              className="quiz-tile"
              onClick={() => {
                setActive(item);
                setSaved("");
              }}
            >
              <span className="quiz-row">
                <i>
                  <Icon size={23} />
                </i>
                {completedAt ? (
                  <small>
                    <Check size={15} /> Готово
                  </small>
                ) : (
                  <small>{quiz.questions.length} вопросов</small>
                )}
              </span>
              <strong>{quiz.title}</strong>
              <span>{quiz.description}</span>
              <b>
                {completedAt ? "Пройти заново" : "Начать"}
                <ArrowRight size={16} />
              </b>
            </button>
          );
        })}
      </div>
    </section>
  );
}
