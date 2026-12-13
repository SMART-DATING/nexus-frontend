import { ArrowLeft, Send } from "lucide-react";
import type { User, Match } from "../shared/api";
import { ChatPartner } from "./ChatControls";
import { ChatMenu } from "./ChatMenu";
import type { Inbox } from "../app/useInbox";
import type { Navigate } from "../app/routes";
import type { Feedback } from "../app/useFeedback";
import { date } from "../shared/date";
import { conversationStarters } from "./conversationStarters";
import { useMessages } from "./useMessages";
export function Conversation({
  user,
  selected,
  inbox,
  navigate,
  feedback,
}: {
  user: User;
  selected: Match;
  inbox: Inbox;
  navigate: Navigate;
  feedback: Feedback;
}) {
  const { matches, manageChat, blocked } = inbox;
  const { report } = feedback;
  const {
    messages,
    text,
    setText,
    busy,
    send,
    messagesViewport,
    followMessages,
  } = useMessages(selected, inbox, feedback);
  return (
    <>
      <div className="chat-title">
        <button
          className="chat-back icon-button"
          aria-label="Все чаты"
          onClick={() => navigate("matches")}
        >
          <ArrowLeft size={20} />
        </button>
        <ChatPartner
          key={selected.id}
          profile={selected.user}
          lastActiveAt={
            matches.find((m) => m.id === selected.id)?.lastActiveAt ??
            selected.lastActiveAt
          }
          onError={report}
          onBlocked={() => blocked(selected.id)}
        />
        <small>Совпадение · {date(selected.createdAt)}</small>
        <ChatMenu
          match={matches.find((m) => m.id === selected.id) ?? selected}
          onAction={(action) => manageChat(selected, action)}
        />
      </div>
      <div
        className="messages"
        ref={messagesViewport}
        aria-live="polite"
        onScroll={(e) => {
          const pane = e.currentTarget;
          followMessages.current =
            pane.scrollHeight - pane.clientHeight - pane.scrollTop < 100;
        }}
      >
        {messages.length === 0 && (
          <div className="chat-hint">
            <p>Первый шаг — самый интересный. Начните с общего:</p>
            <div className="icebreaker-row">
              {conversationStarters(user.profile, selected.user).map(
                (prompt) => (
                  <button
                    type="button"
                    className="icebreaker"
                    key={prompt}
                    onClick={() => setText(prompt)}
                  >
                    {prompt}
                  </button>
                ),
              )}
            </div>
          </div>
        )}
        {messages.map((m) => (
          <div
            className={"message " + (m.senderId === user.id ? "mine" : "")}
            key={m.id}
          >
            <p>{m.text}</p>
            <small>{date(m.createdAt)}</small>
          </div>
        ))}
      </div>
      <form className="composer" onSubmit={send}>
        <input
          aria-label="Сообщение"
          placeholder="Сообщение…"
          maxLength={5000}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button
          className="primary"
          aria-label="Отправить сообщение"
          disabled={busy || !text.trim()}
        >
          <Send size={18} />
        </button>
      </form>
    </>
  );
}
