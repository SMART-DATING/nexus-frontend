import { useState } from "react";
import {
  ArrowRight,
  LoaderCircle,
  LockKeyhole,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import type { User } from "../shared/api";
import { MatchCelebration } from "./MatchCelebration";
import { PreferencesDialog } from "./PreferencesDialog";
import { SwipeDeck } from "./SwipeDeck";
import {
  DiscoverySetup,
  InviteFriends,
  isReady,
} from "../profile/WelcomeSetup";
import { useRecommendations } from "./useRecommendations";
import type { Navigate } from "../app/routes";
import type { Feedback } from "../app/useFeedback";
import { ReviewPanel } from "../moderation/ReviewPanel";
export function DiscoveryPage({
  user,
  navigate,
  openSetup,
  feedback,
  refresh,
  setPrivacyOpen,
  setAmbientPhoto,
  swipe,
}: {
  user: User;
  navigate: Navigate;
  openSetup: (i: number) => void;
  feedback: Feedback;
  refresh: () => Promise<User>;
  setPrivacyOpen: (v: boolean) => void;
  setAmbientPhoto: (p?: HTMLImageElement) => void;
  swipe: (v: number) => void;
}) {
  const [filters, setFilters] = useState(false);
  const ready = isReady(user.profile);
  const checking = ["PENDING", "REJECTED"].includes(
    user.profile.reviewStatus ?? "",
  );
  const {
    people,
    loading,
    busy,
    react,
    celebration,
    setCelebration,
    reload,
    restartRecommendations,
  } = useRecommendations(ready && !checking, feedback);
  return (
    <>
      {" "}
      {celebration && (
        <MatchCelebration
          match={celebration}
          me={user.profile}
          onClose={() => setCelebration(null)}
          onOpen={() => {
            navigate("matches", celebration);
            setCelebration(null);
          }}
        />
      )}
      {user.discoveryHidden && (
        <div className="hidden-profile-notice">
          <LockKeyhole size={18} />
          <span>Анкета скрыта от новых людей.</span>
          <button className="text-button" onClick={() => setPrivacyOpen(true)}>
            Изменить
          </button>
        </div>
      )}
      <div className="page-heading">
        <div>
          <span className="eyebrow">БЛИЖЕ, ЧЕМ КАЖЕТСЯ</span>
          <h1>
            На одной волне<span className="dot">.</span>
          </h1>
          <p>Знакомься с теми, кто тебя понимает.</p>
        </div>
        <button
          className="outline preferences-button"
          title="Предпочтения"
          aria-expanded={filters}
          aria-controls="preferences-panel"
          onClick={() => setFilters(!filters)}
        >
          <SlidersHorizontal size={17} />
          Предпочтения
        </button>
      </div>
      {filters && (
        <PreferencesDialog
          user={user}
          onClose={() => setFilters(false)}
          onSaved={async () => {
            await refresh();
            if (ready && !checking) await reload();
            feedback.setToast("Предпочтения сохранены");
          }}
        />
      )}
      {!ready ? (
        <DiscoverySetup profile={user.profile} onOpen={openSetup} />
      ) : checking ? (
        <ReviewPanel
          user={user}
          refresh={refresh}
          openSetup={openSetup}
          report={feedback.report}
        />
      ) : loading && !people.length ? (
        <div className="boot">
          <LoaderCircle className="spin" />
          Ищем общее…
        </div>
      ) : people.length === 0 ? (
        <div className="empty discovery-empty">
          <Sparkles size={40} />
          <h2>Новые лица ещё появятся</h2>
          <p>
            Пока больше никого нет. Попробуй изменить предпочтения или позови
            друзей — так появится больше поводов познакомиться.
          </p>
          <div className="empty-actions">
            <button
              className="primary"
              disabled={busy}
              onClick={restartRecommendations}
            >
              <RotateCcw size={18} />
              {busy ? "Обновляем подборку…" : "Обновить подборку"}
            </button>
            <button className="outline" onClick={() => setFilters(true)}>
              <SlidersHorizontal size={17} />
              Изменить предпочтения
            </button>
            <button className="text-button" onClick={() => navigate("matches")}>
              К чатам <ArrowRight size={17} />
            </button>
          </div>
          <InviteFriends />
        </div>
      ) : (
        <SwipeDeck
          people={people}
          busy={busy}
          onReact={react}
          onPhotoLoaded={setAmbientPhoto}
          onSwipeProgress={swipe}
        />
      )}
    </>
  );
}
