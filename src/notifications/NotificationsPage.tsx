import { Sparkles, ArrowRight, ArrowUpRight, Heart, X } from "lucide-react";
import { api, type User, type Match } from "../shared/api";
import { Empty } from "../shared/Empty";
import { date } from "../shared/date";
import type { useQuizReminder } from "../matching/useQuizReminder";
import type { useNavigation } from "../app/useNavigation";
import type { Inbox } from "../app/useInbox";
export function NotificationsPage({
  inbox,
  nav,
  reminder,
  report,
  refresh,
}: {
  inbox: Inbox;
  nav: ReturnType<typeof useNavigation>;
  reminder: ReturnType<typeof useQuizReminder>;
  report: (e: unknown) => void;
  refresh: () => Promise<User>;
}) {
  const { notices, setNotices } = inbox;
  const { navigate, openSetup } = nav;
  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">НЕ ПРОПУСТИТЕ ВАЖНОЕ</span>
          <h1>Уведомления</h1>
        </div>
      </div>
      {reminder.pending && (
        <div className="story-reminder-notice">
          <button
            className="reminder-open"
            onClick={() => {
              reminder.dismiss();

              openSetup(2);
            }}
          >
            <Sparkles size={22} />
            <span>
              <strong>Тест «{reminder.title}»</strong>
              <small>
                Десять вопросов с вариантами. Пройти можно в любое время.
              </small>
            </span>
            <ArrowRight size={18} />
          </button>
          <button
            className="icon-button"
            aria-label="Убрать напоминание"
            onClick={reminder.dismiss}
          >
            <X size={16} />
          </button>
        </div>
      )}
      {notices.length === 0 && !reminder.pending ? (
        <Empty
          title="Пока всё спокойно"
          text="Здесь появятся новые совпадения и сообщения."
        />
      ) : (
        <div className="notices">
          {notices.map((n) => (
            <button
              key={n.id}
              className={n.seen ? "" : "unread"}
              onClick={async () => {
                try {
                  await api(`/notifications/${n.id}/read`, "PATCH");
                  setNotices((old) =>
                    old.map((x) => (x.id === n.id ? { ...x, seen: true } : x)),
                  );
                  if (n.matchId == null) {
                    await refresh();
                    openSetup(0);
                    return;
                  }
                  const m = await api<Match>(`/matches/${n.matchId}`);
                  navigate("matches", m);
                } catch (e) {
                  report(e);
                }
              }}
            >
              <div className="avatar">
                {n.matchId == null ? (
                  <Sparkles size={20} />
                ) : (
                  <Heart size={20} />
                )}
              </div>
              <div>
                <strong>{n.text}</strong>
                <small>{date(n.createdAt)}</small>
              </div>
              <ArrowUpRight size={20} />
            </button>
          ))}
        </div>
      )}
    </>
  );
}
