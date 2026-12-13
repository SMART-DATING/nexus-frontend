import { ArrowUpRight, Pin } from "lucide-react";
import { value, type User, type Match } from "../shared/api";
import { ProfileAvatar as Avatar } from "../profile/ProfileAvatar";
import { BlockedUsers } from "./ChatControls";
import { ChatMenu } from "./ChatMenu";
import { Conversation } from "./Conversation";
import { Empty } from "../shared/Empty";
import type { Inbox } from "../app/useInbox";
import type { Navigate } from "../app/routes";
import type { Feedback } from "../app/useFeedback";
export function ChatsPage({
  user,
  inbox,
  navigate,
  selected,
  feedback,
}: {
  user: User;
  inbox: Inbox;
  navigate: Navigate;
  selected: Match | null;
  feedback: Feedback;
}) {
  const { matches, manageChat, loading, unblocked } = inbox;
  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">СИМПАТИЯ ВЗАИМНА</span>
          <h1>Чаты</h1>
          <p>Здесь начинается ваш разговор.</p>
        </div>
        <BlockedUsers onError={feedback.report} onUnblocked={unblocked} />
      </div>
      {loading && !matches.length && !selected ? (
        <div className="boot">Загружаем совпадения…</div>
      ) : matches.length === 0 ? (
        <Empty
          title="Ваша история ещё впереди"
          text="Поставьте симпатию в подборке. Если она взаимна, здесь появится чат."
          action={() => navigate("discover")}
          label="К знакомствам"
        />
      ) : (
        <div className={`chat-layout ${selected ? "conversation-open" : ""}`}>
          <div className="match-list">
            {matches.map((m) => (
              <ChatMenu
                key={m.id}
                match={m}
                onAction={(action) => manageChat(m, action)}
              >
                <button
                  className={selected?.id === m.id ? "selected" : ""}
                  key={m.id}
                  onClick={() => navigate("matches", m)}
                >
                  <Avatar profile={m.user} />
                  <div>
                    <strong>{value(m.user, "display_name")}</strong>
                    <small>{m.pinned && <Pin size={12} />}Открыть чат</small>
                  </div>
                  {(m.unreadCount ?? 0) > 0 && (
                    <span
                      className="unread-badge"
                      aria-label={`Непрочитанных в этом чате: ${m.unreadCount}`}
                    >
                      {m.unreadCount! > 99 ? "99+" : m.unreadCount}
                    </span>
                  )}
                  <ArrowUpRight size={16} />
                </button>
              </ChatMenu>
            ))}
          </div>
          <section className="chat">
            {selected ? (
              <Conversation
                key={selected.id}
                user={user}
                selected={selected}
                inbox={inbox}
                navigate={navigate}
                feedback={feedback}
              />
            ) : (
              <Empty
                title="Выберите собеседника"
                text="Здесь начинается ваше общение."
              />
            )}
          </section>
        </div>
      )}
    </>
  );
}
