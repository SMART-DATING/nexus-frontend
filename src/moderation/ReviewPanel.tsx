import { useState } from "react";
import { BadgeCheck, Clock3, MessageSquareWarning } from "lucide-react";
import type { User } from "../shared/api";
export function ReviewPanel({
  user,
  openSetup,
  refresh,
  report,
}: {
  user: User;
  openSetup: (i: number) => void;
  refresh: () => Promise<User>;
  report: (e: unknown) => void;
}) {
  const [busy, setBusy] = useState(false);
  const rejected = user.profile.reviewStatus === "REJECTED";
  return (
    <section className="empty review-panel">
      {rejected ? <MessageSquareWarning size={38} /> : <Clock3 size={38} />}
      <h2>{rejected ? "Нужно исправить анкету" : "Анкета на проверке"}</h2>
      <p>
        {rejected
          ? user.profile.reviewReason
          : "Модератор проверит открытые поля и фотографии. Когда всё будет готово, придёт уведомление."}
      </p>
      <div className="empty-actions">
        <button className="primary" onClick={() => openSetup(rejected ? 0 : 2)}>
          {rejected ? "Изменить анкету" : "Пройти тест"}
        </button>
        <button className="outline" onClick={() => openSetup(1)}>
          Мои фото
        </button>
        <button
          className="text-button"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            try {
              await refresh();
            } catch (e) {
              report(e);
            } finally {
              setBusy(false);
            }
          }}
        >
          {busy ? "Проверяем…" : "Проверить статус"}
        </button>
      </div>
    </section>
  );
}
export function Verified() {
  return (
    <span className="verified-profile" title="Модератор проверил анкету и фото">
      <BadgeCheck size={17} />
      Эта анкета подтверждена
    </span>
  );
}
