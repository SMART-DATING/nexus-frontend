import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { api } from "../shared/api";
import { Dialog } from "../shared/Dialog";
import { ReviewForm, type ReviewItem } from "./ReviewForm";
export function ModerationQueue({ onClose }: { onClose: () => void }) {
  const [items, setItems] = useState<ReviewItem[]>([]);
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
        if (alive) setItems(rows);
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
          {note || "Проверь открытые поля и все фотографии"}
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
        <ReviewForm
          key={items[0].revision}
          item={items[0]}
          onDone={(message) => {
            setNote(message);
            setPage(page + 1);
          }}
        />
      ) : (
        <p>Все анкеты проверены.</p>
      )}
    </Dialog>
  );
}
