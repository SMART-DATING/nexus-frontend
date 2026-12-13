import { useEffect, useRef, useState } from "react";
import {
  Compass,
  MessageCircle,
  UserRound,
  Bell,
  Eye,
  Shield,
  LogOut,
  ChevronDown,
  Sparkles,
} from "lucide-react";
import { value, type User } from "../shared/api";
import { ProfileAvatar } from "../profile/ProfileAvatar";
import type { Tab } from "./routes";
export function AppNavigation({
  user,
  tab,
  unread,
  unreadMessages,
  testsActive,
  onTests,
  onNavigate,
  onPreview,
  onPrivacy,
  onModerate,
  onLogout,
}: {
  user: User;
  tab: Tab;
  unread: boolean;
  unreadMessages: number;
  testsActive: boolean;
  onTests: () => void;
  onNavigate: (tab: Tab) => void;
  onPreview: () => void;
  onPrivacy: () => void;
  onModerate: () => void;
  onLogout: () => void;
}) {
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      if (!menu.current?.contains(e.target as Node)) setOpen(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);
  useEffect(() => setOpen(false), [tab]);
  const name = value(user.profile, "display_name") || "Твой профиль";
  return (
    <header className="app-navigation">
      <a className="brand" href="/" aria-label="Nexus — знакомства">
        <img src="/nexus-mark.svg" alt="" />
        nexus
      </a>
      <nav className="primary-navigation" aria-label="Основные разделы">
        {[
          { id: "discover", label: "Знакомства", icon: Compass },
          { id: "matches", label: "Чаты", icon: MessageCircle },
          { id: "tests", label: "Для подбора", icon: Sparkles },
          { id: "profile", label: "Профиль", icon: UserRound },
        ].map((n) => (
          <button
            key={n.id}
            className={
              (n.id === "tests" ? testsActive : tab === n.id && !testsActive)
                ? "active"
                : ""
            }
            aria-current={
              (n.id === "tests" ? testsActive : tab === n.id && !testsActive)
                ? "page"
                : undefined
            }
            onClick={() =>
              n.id === "tests" ? onTests() : onNavigate(n.id as Tab)
            }
          >
            <n.icon size={19} />
            <span>{n.label}</span>
            {n.id === "matches" && unreadMessages > 0 && (
              <span
                className="unread-badge"
                aria-label={`Непрочитанных сообщений: ${unreadMessages}`}
              >
                {unreadMessages > 99 ? "99+" : unreadMessages}
              </span>
            )}
          </button>
        ))}
      </nav>
      <div className="navigation-actions">
        <button
          className="icon-button notification-trigger"
          aria-label="Открыть уведомления"
          onClick={() => onNavigate("notifications")}
        >
          <Bell size={20} />
          {unread && <i />}
        </button>
        <div className="account-popover" ref={menu}>
          <button
            ref={trigger}
            className="account-trigger"
            aria-label={`Профиль и настройки: ${name}`}
            aria-expanded={open}
            aria-controls="account-options"
            onClick={() => setOpen(!open)}
          >
            <ProfileAvatar profile={user.profile} />
            <span className="account-name">{name}</span>
            <ChevronDown size={15} />
          </button>
          {open && (
            <div id="account-options" className="account-options">
              <strong>{name}</strong>
              <button
                onClick={() => {
                  setOpen(false);
                  trigger.current?.focus();
                  onPreview();
                }}
              >
                <Eye size={18} />
                Посмотреть анкету
              </button>
              <button
                onClick={() => {
                  setOpen(false);
                  onNavigate("profile");
                }}
              >
                <UserRound size={18} />
                Редактировать профиль
              </button>
              <button
                onClick={() => {
                  setOpen(false);
                  trigger.current?.focus();
                  onPrivacy();
                }}
              >
                <Shield size={18} />
                Мои данные
              </button>
              {user.moderator && (
                <button
                  onClick={() => {
                    setOpen(false);
                    onModerate();
                  }}
                >
                  <Shield size={18} />
                  Модерация
                </button>
              )}
              <hr />
              <button
                onClick={() => {
                  setOpen(false);
                  onLogout();
                }}
              >
                <LogOut size={18} />
                Выйти
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
