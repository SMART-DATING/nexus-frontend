import { useState } from "react";
import { api, type User } from "../shared/api";
import { QuizLibrary } from "./QuizLibrary";
import { InterestPicker } from "./InterestPicker";
export function MatchingSetup({
  user,
  interests,
  onSaved,
}: {
  user: User;
  interests: string[];
  onSaved: () => Promise<unknown>;
}) {
  const [chosen, setChosen] = useState(user.profile.interests);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const changed =
    chosen.length !== user.profile.interests.length ||
    chosen.some((item) => !user.profile.interests.includes(item));
  async function save() {
    setBusy(true);
    setError("");
    try {
      await api("/profiles/me", "PUT", {
        properties: user.profile.properties,
        interests: chosen,
      });
      await onSaved();
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Не удалось сохранить интересы",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="matching-setup">
      <QuizLibrary onSaved={onSaved} />
      <section className="matching-topics" aria-label="Твои интересы">
        <h2>Твои интересы</h2>
        <p>
          Выбери до десяти тем для анкеты. Общие темы подсветим при знакомстве.
        </p>
        <InterestPicker
          items={interests}
          selected={chosen}
          onChange={setChosen}
          disabled={busy}
        />
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        <div className="quiz-row">
          <small>
            {chosen.length}/10 ·{" "}
            {user.profile.properties.length !== 4
              ? "Сначала заполни основные данные в профиле"
              : changed
                ? "После сохранения анкета пройдёт проверку"
                : "Темы видны в анкете"}
          </small>
          <button
            className="primary"
            disabled={!changed || busy || user.profile.properties.length !== 4}
            onClick={save}
          >
            {busy ? "Сохраняем…" : "Сохранить интересы"}
          </button>
        </div>
      </section>
    </div>
  );
}
