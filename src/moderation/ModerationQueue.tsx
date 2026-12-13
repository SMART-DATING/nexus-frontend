import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { api } from "../shared/api";
import { Dialog } from "../shared/Dialog";
import { ReviewForm, type ReviewItem } from "./ReviewForm";
export function ModerationQueue({ onClose }: { onClose: () => void }) {
  const [items, setItems] = useState<ReviewItem[]>([]);
  const [selected, setSelected] = useState<number>();
  const current = items.find((row) => row.userId === selected) ?? items[0];
  const [page, setPage] = useState(0);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError("");
    api<ReviewItem[]>("/moderation")
      .then((rows) => {
        if (alive) {
          setItems(rows);
          setSelected(undefined);
        }
      })
      .catch((e) => {
        if (alive) setError(e.message);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [page]);
  return (
    <Dialog
      title="Модерация анкет"
      className="moderation-dialog"
      onClose={onClose}
    >
      <div className="quiz-row">
        <small role="status">
          {note ||
            (items.length
              ? "На проверке · " +
                items.length +
                (items.length === 10 ? "+" : "")
              : "Очередь анкет")}
        </small>
        <button className="text-button" onClick={() => setPage(page + 1)}>
          <RefreshCw size={15} />
          Обновить
        </button>
      </div>
      {loading ? (
        <p>Загружаем очередь…</p>
      ) : error ? (
        <p role="alert">{error}</p>
      ) : items.length ? (
        <>
          {items.length > 1 && (
            <div
              role="group"
              className="review-queue"
              aria-label="Очередь на проверку"
            >
              {items.map((row) => (
                <button
                  type="button"
                  aria-pressed={row.userId === current.userId}
                  key={row.userId}
                  onClick={() => {
                    setSelected(row.userId);
                    setNote("");
                  }}
                >
                  <strong>
                    {row.properties.display_name || "Анкета"} · №{row.userId}
                  </strong>
                  <small>
                    {row.properties.city} · {row.photoIds.length} фото
                  </small>
                </button>
              ))}
            </div>
          )}
          <ReviewForm
            key={current.userId + ":" + current.revision}
            item={current}
            onDone={(message) => {
              setNote(message);
              setPage(page + 1);
            }}
          />
        </>
      ) : (
        <p>Все анкеты проверены.</p>
      )}
    </Dialog>
  );
}
