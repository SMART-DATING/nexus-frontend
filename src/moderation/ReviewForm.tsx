import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { api, fetchPhoto } from "../shared/api";
export type ReviewItem = {
  userId: number;
  revision: string;
  properties: Record<string, string>;
  interests: string[];
  photoIds: number[];
};

export function ReviewForm({
  item,
  onDone,
}: {
  item: ReviewItem;
  onDone: (message: string) => void;
}) {
  const [expanded, setExpanded] = useState<number | null>(null);
  const [loaded, setLoaded] = useState(0);
  const [urls, setUrls] = useState<string[]>([]);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const path = "/moderation/" + item.userId;
  useEffect(() => {
    let active = true;
    let links: string[] = [];
    Promise.all(
      item.photoIds.map((id) =>
        fetchPhoto(
          path +
            "/photos/" +
            id +
            "?revision=" +
            encodeURIComponent(item.revision),
        ),
      ),
    )
      .then((blobs) => {
        if (!active) return;
        links = blobs.map((blob) => URL.createObjectURL(blob));
        setUrls(links);
      })
      .catch((e) => {
        if (active) setError(e.message);
      });
    return () => {
      active = false;
      links.forEach((link) => URL.revokeObjectURL(link));
    };
  }, [item, path]);
  async function decide(approve: boolean) {
    setBusy(true);
    setError("");
    try {
      await api(path, "POST", {
        revision: item.revision,
        approve,
        reason: approve ? null : reason.trim(),
      });
      onDone(
        approve ? "Анкета подтверждена" : "Анкета отправлена на доработку",
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Не удалось сохранить решение");
    } finally {
      setBusy(false);
    }
  }
  const ready = urls.length > 0 && loaded === item.photoIds.length;
  const fields = item.properties;
  return (
    <section className="review-form">
      <h3>{fields.display_name}</h3>
      <p>
        {[fields.city, fields.birth_date, ...item.interests]
          .filter(Boolean)
          .join(" · ")}
      </p>
      {fields.bio && <p>{fields.bio}</p>}
      <div className="review-photos">
        {urls.map((url, i) => (
          <button
            type="button"
            key={url}
            aria-expanded={expanded === i}
            onClick={() => setExpanded(expanded === i ? null : i)}
            title={expanded === i ? "Уменьшить" : "Увеличить фото"}
          >
            <img
              src={url}
              alt={"Фото " + (i + 1)}
              onLoad={() => setLoaded((n) => n + 1)}
              onError={() =>
                setError(
                  "Фото не открылось. Обнови очередь и попробуй ещё раз.",
                )
              }
            />
          </button>
        ))}
      </div>
      {!ready && !error && <p role="status">Загружаем фото…</p>}
      <label>
        Причина возврата
        <input
          placeholder="Что нужно исправить?"
          maxLength={200}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
        />
      </label>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <div className="quiz-row">
        <button
          className="outline"
          disabled={busy || !reason.trim() || !ready}
          onClick={() => decide(false)}
        >
          Вернуть на доработку
        </button>
        <button
          className="primary"
          disabled={busy || !ready}
          onClick={() => decide(true)}
        >
          <Check size={17} />
          Подтвердить
        </button>
      </div>
    </section>
  );
}
