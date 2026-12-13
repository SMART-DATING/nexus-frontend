import { useState } from "react";
import { LogOut } from "lucide-react";
import { api, type User, type Profile } from "../shared/api";
import { ProfileAvatar as Avatar } from "./ProfileAvatar";
import { PhotoUpload } from "../photos/PhotoUpload";
import { ProfileEditor } from "./ProfileEditor";
import { ProfileTabs } from "./ProfileTabs";
import { MatchingSetup } from "../matching/MatchingSetup";
import { Verified } from "../moderation/ReviewPanel";
import { SetupChecklist, isReady } from "./WelcomeSetup";
import type { useNavigation } from "../app/useNavigation";
import type { Feedback } from "../app/useFeedback";
export function ProfilePage({
  user,
  nav,
  feedback,
  refresh,
  onProfile,
  logout,
  setPreviewOpen,
  interests,
}: {
  user: User;
  nav: ReturnType<typeof useNavigation>;
  feedback: Feedback;
  refresh: () => Promise<User>;
  onProfile: (p: Profile) => void;
  logout: () => void;
  setPreviewOpen: (v: boolean) => void;
  interests: string[];
}) {
  const { profileSection, openSetup, navigate, changeSection } = nav;
  const { setError, setToast, report } = feedback;
  const [busy, setBusy] = useState(false);
  const complete = user.profile.properties.length === 4;
  const ready = isReady(user.profile);
  return (
    <>
      <div className="page-heading">
        <div>
          <span className="eyebrow">БЫТЬ СОБОЙ — ЛУЧШЕЕ НАЧАЛО</span>
          <h1>{profileSection === 2 ? "Для подбора" : "Твой профиль"}</h1>
          <p>
            {profileSection === 2
              ? "Выбирай темы и проходи тесты в своём темпе. Ответы видишь только ты."
              : "Фото, пара слов и то, что важно тебе."}
          </p>
        </div>
        {profileSection !== 2 && (
          <button
            className="outline own-preview-button"
            onClick={() => setPreviewOpen(true)}
          >
            <Avatar profile={user.profile} />
            Посмотреть анкету
          </button>
        )}
      </div>

      {profileSection !== 2 && user.profile.verified && <Verified />}
      {profileSection !== 2 && user.profile.reviewStatus === "PENDING" && (
        <p className="review-state">
          {ready
            ? "Анкета на проверке. После решения придёт уведомление."
            : "Для проверки заполни анкету и добавь фото."}
        </p>
      )}
      {profileSection !== 2 && user.profile.reviewStatus === "REJECTED" && (
        <p role="alert" className="review-state">
          Исправь анкету и сохрани изменения. {user.profile.reviewReason}
        </p>
      )}
      {!ready && <SetupChecklist profile={user.profile} onOpen={openSetup} />}
      <div className="matching-editor" hidden={profileSection !== 2}>
        {profileSection === 2 && (
          <MatchingSetup user={user} interests={interests} onSaved={refresh} />
        )}
      </div>
      <div className="profile-editor-view" hidden={profileSection === 2}>
        <ProfileTabs
          initialTab={profileSection === 2 ? 0 : profileSection}
          onChange={changeSection}
          about={
            <ProfileEditor
              key={user.id}
              user={user}
              busy={busy}
              onSave={async (p) => {
                setBusy(true);
                setError("");
                try {
                  await api("/profiles/me", "PUT", p);
                  await refresh();
                  setToast("Профиль сохранён");
                } catch (e) {
                  report(e);
                } finally {
                  setBusy(false);
                }
              }}
            />
          }
          photos={
            <PhotoUpload
              profile={user.profile}
              onDiscover={complete ? () => navigate("discover") : undefined}
              onSaved={onProfile}
            />
          }
        />
      </div>
      {profileSection !== 2 && (
        <button className="text-button profile-logout" onClick={logout}>
          <LogOut size={17} />
          Выйти из аккаунта
        </button>
      )}
    </>
  );
}
