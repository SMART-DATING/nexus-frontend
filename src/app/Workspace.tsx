import { useState, useRef, useEffect } from "react";
import { X } from "lucide-react";
import { api, type User, type Profile } from "../shared/api";
import { AppNavigation } from "./AppNavigation";
import { ProfilePreview } from "../profile/ProfilePreview";
import { Toast } from "../shared/Toast";
import { Dialog } from "../shared/Dialog";
import { DataControls } from "../profile/DataControls";
import { Onboarding } from "../auth/Onboarding";
import {
  AmbientBackdrop,
  type AmbientFeedback,
} from "../shared/AmbientBackdrop";
import { DiscoveryPage } from "../discovery/DiscoveryPage";
import { ProfilePage } from "../profile/ProfilePage";
import { ChatsPage } from "../chats/ChatsPage";
import { NotificationsPage } from "../notifications/NotificationsPage";
import { ModerationQueue } from "../moderation/ModerationQueue";
import { useInbox } from "./useInbox";
import { useFeedback } from "./useFeedback";
import { useNavigation } from "./useNavigation";
import { QuizInvitation } from "../matching/QuizInvitation";
import { useQuizReminder } from "../matching/useQuizReminder";

export function Workspace({
  user,
  refresh,
  logout,
  onProfile,
}: {
  user: User;
  refresh: () => Promise<User>;
  logout: () => Promise<void>;
  onProfile: (p: Profile) => void;
}) {
  const feedback = useFeedback();
  const { report, error, setError, toast, setToast } = feedback;
  const nav = useNavigation(() => setError(""), report);
  const { tab, navigate, openSetup, profileSection, selected } = nav;
  const inbox = useInbox(nav, feedback);
  const { matches, notices } = inbox;
  const reminder = useQuizReminder(user);
  const [moderating, setModerating] = useState(!!user.moderator);
  const [interests, setInterests] = useState<string[]>([]);
  const complete = user.profile.properties.length === 4;
  const signOut = () => void logout().catch(report);
  const ambient = useRef<AmbientFeedback>(null);
  const [ambientPhoto, setAmbientPhoto] = useState<
    HTMLImageElement | undefined
  >();
  const [onboardingDismissed, setOnboardingDismissed] = useState<number | null>(
    () => Number(sessionStorage.getItem("nexus-onboarding-dismissed")) || null,
  );
  const [privacyOpen, setPrivacyOpen] = useState(false),
    [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    let active = true;
    api<{ items: string[] }>("/interests")
      .then((r) => {
        if (active) setInterests(r.items);
      })
      .catch((e) => {
        if (active) report(e);
      });
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    if (user.profile.reviewStatus !== "PENDING" || !user.profile.photoCount)
      return;
    let pending = false;
    const timer = setInterval(async () => {
      if (pending || document.visibilityState !== "visible") return;
      pending = true;
      try {
        await refresh();
      } catch (e) {
        report(e);
      } finally {
        pending = false;
      }
    }, 15000);
    return () => clearInterval(timer);
  }, [user.profile.reviewStatus, user.profile.photoCount]);
  const [deckVersion, setDeckVersion] = useState(0);
  const invitation = (
    <QuizInvitation
      inline={!complete && onboardingDismissed !== user.id}
      reminder={reminder}
      onSaved={async () => {
        await refresh();
        setDeckVersion((v) => v + 1);
      }}
    />
  );
  if (!complete && !user.moderator && onboardingDismissed !== user.id)
    return (
      <>
        <Onboarding
          invitation={invitation}
          key={user.id}
          user={user}
          interests={interests}
          onDone={async () => {
            const current = await refresh();
            if (
              (current.profile.photoCount ??
                current.profile.photos?.length ??
                0) > 0
            ) {
              navigate("discover");
              setToast("Профиль сохранён.");
            } else {
              openSetup(1);
              setToast("Добавь хотя бы одно фото для проверки анкеты.");
            }
          }}
          onLater={() => {
            void refresh()
              .then((current) => {
                sessionStorage.setItem(
                  "nexus-onboarding-dismissed",
                  String(user.id),
                );
                setOnboardingDismissed(user.id);
                openSetup(current.profile.properties.length === 4 ? 2 : 0);
              })
              .catch(report);
          }}
        />
        {error && (
          <div className="onboarding-error" role="alert">
            {error}
            <button
              onClick={() => {
                void api<{ items: string[] }>("/interests")
                  .then((r) => setInterests(r.items))
                  .then(refresh)
                  .then(() => setError(""))
                  .catch(report);
              }}
            >
              Повторить
            </button>
          </div>
        )}
      </>
    );
  return (
    <div className={`app is-${tab} ${selected ? "has-chat" : ""}`}>
      <AmbientBackdrop
        ref={ambient}
        photo={tab === "discover" ? ambientPhoto : undefined}
      />
      <AppNavigation
        user={user}
        tab={tab}
        unread={reminder.pending || notices.some((n) => !n.seen)}
        unreadMessages={matches.reduce(
          (sum, m) => sum + (m.unreadCount ?? 0),
          0,
        )}
        testsActive={tab === "profile" && profileSection === 2}
        onTests={() => openSetup(2)}
        onModerate={() => setModerating(true)}
        onNavigate={navigate}
        onPreview={() => setPreviewOpen(true)}
        onPrivacy={() => setPrivacyOpen(true)}
        onLogout={signOut}
      />
      {tab !== "notifications" &&
        !(tab === "profile" && profileSection === 2) &&
        invitation}
      {moderating && user.moderator && (
        <ModerationQueue onClose={() => setModerating(false)} />
      )}
      {previewOpen && (
        <ProfilePreview
          profile={user.profile}
          onClose={() => setPreviewOpen(false)}
          onEdit={() => {
            setPreviewOpen(false);
            navigate("profile");
          }}
        />
      )}
      {privacyOpen && (
        <Dialog title="Мои данные" onClose={() => setPrivacyOpen(false)}>
          <DataControls
            user={user}
            onChanged={async () => {
              await refresh();
            }}
          />
        </Dialog>
      )}
      <main className="workspace" key={tab}>
        {error && (
          <div role="alert" className="error">
            {error}
            <button aria-label="Закрыть ошибку" onClick={() => setError("")}>
              <X size={16} />
            </button>
          </div>
        )}
        <Toast message={toast} onDismiss={() => setToast("")} />

        {tab === "discover" && (
          <DiscoveryPage
            key={deckVersion}
            user={user}
            navigate={navigate}
            refresh={refresh}
            feedback={feedback}
            setPrivacyOpen={setPrivacyOpen}
            openSetup={openSetup}
            setAmbientPhoto={setAmbientPhoto}
            swipe={(v) => ambient.current?.swipe(v)}
          />
        )}
        {tab === "profile" && (
          <ProfilePage
            user={user}
            nav={nav}
            interests={interests}
            feedback={feedback}
            refresh={refresh}
            onProfile={onProfile}
            logout={signOut}
            setPreviewOpen={setPreviewOpen}
          />
        )}
        {tab === "matches" && (
          <ChatsPage
            inbox={inbox}
            user={user}
            selected={selected}
            navigate={navigate}
            feedback={feedback}
          />
        )}
        {tab === "notifications" && (
          <NotificationsPage
            inbox={inbox}
            reminder={reminder}
            nav={nav}
            report={report}
            refresh={refresh}
          />
        )}
        <footer>
          <span>nexus ✳</span>
          <small>Знакомства со смыслом</small>
          <small>Nexus · 2026</small>
        </footer>
      </main>
    </div>
  );
}
