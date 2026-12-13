import { useState } from "react";
import { api } from "../shared/api";
type Story = { id: number; title: string; content: string };
export function LegacyStories({
  onChanged,
}: {
  onChanged: () => Promise<void>;
}) {
  const [stories, setStories] = useState<Story[] | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState<number | null>(null);
  async function update(id?: number) {
    setBusy(true);
    setError("");
    try {
      if (id !== undefined) {
        await api("/contexts/me/" + id, "DELETE");
        setConfirm(null);
        setStories((prev) => prev?.filter((s) => s.id !== id) ?? []);
        await onChanged();
      } else {
        const result = await api<{ items: Story[] }>("/contexts/me");
        setStories(result.items);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Не удалось обновить архив");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="data-explanation">
      <h3>Архив личных рассказов</h3>
      <p>Эти записи больше не участвуют в подборе.</p>
      {!stories && (
        <button className="outline" disabled={busy} onClick={() => update()}>
          Показать архив
        </button>
      )}
      {stories?.map((s) => (
        <article key={s.id}>
          <strong>{s.title}</strong>
          <p>{s.content}</p>
          {confirm === s.id ? (
            <>
              <button
                className="outline"
                disabled={busy}
                onClick={() => update(s.id)}
              >
                Удалить навсегда
              </button>
              <button
                className="text-button"
                disabled={busy}
                onClick={() => setConfirm(null)}
              >
                Отмена
              </button>
            </>
          ) : (
            <button
              className="text-button"
              disabled={busy}
              onClick={() => setConfirm(s.id)}
            >
              Удалить рассказ
            </button>
          )}
        </article>
      ))}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}
