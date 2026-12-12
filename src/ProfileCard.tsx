import { type ReactNode } from "react";
import { Heart, MapPin, Sparkles } from "lucide-react";
import { value, type Profile } from "./api";
import { PhotoGallery } from "./PhotoGallery";

export function ProfileCard({
  profile: p,
  own = false,
  onPhotoChange,
  onPhotoLoaded,
  children,
}: {
  profile: Profile;
  own?: boolean;
  onPhotoChange?: (url?: string) => void;
  onPhotoLoaded?: (photo?: HTMLImageElement) => void;
  children?: ReactNode;
}) {
  const scoreHint = typeof p.storyScore !== "number"
    ? undefined
    : typeof p.interestScore === "number"
      ? `Общие темы: ${Math.round(p.interestScore * 100)}%. Рассказы: ${Math.round(p.storyScore * 100)}%. Итог равен среднему до округления.`
      : "У кого-то из вас нет выбранных тем. Учитываем только рассказы.";
  const common = p.commonInterests ?? [];
  const name = value(p, "display_name") || "Имя скрыто";
  return (
    <div
      className={`profile-card-content ${value(p, "bio").length > 280 ? "long-bio" : ""}`}
    >
      <div className="mobile-profile-heading">
        <div>
          <strong>{name}</strong>
          {value(p, "city") && (
            <span>
              <MapPin size={13} />
              {value(p, "city")}
            </span>
          )}
        </div>
        {!own && typeof p.compatibilityScore === "number" && (
          <span className="mobile-score" title={scoreHint}>
            <Sparkles size={14} />
            {Math.round(Math.min(1, Math.max(0, p.compatibilityScore)) * 100)}%
            <small>совпадения</small>
          </span>
        )}
      </div>
      <div className={`swipe-portrait art-${p.userId % 6}`}>
        <PhotoGallery profile={p} onPhotoChange={onPhotoChange} onPhotoLoaded={onPhotoLoaded} />
        {children}
      </div>
      <div className="swipe-story">
        {!own && typeof p.compatibilityScore === "number" && (
          <span className="story-label" title={scoreHint}>
            <Sparkles size={16} />
            {typeof p.compatibilityScore === "number"
              ? `${Math.round(Math.min(1, Math.max(0, p.compatibilityScore)) * 100)}% совпадения`
              : "По твоей истории"}
          </span>
        )}
        <div className="profile-identity">
          <h2>{name}</h2>
          {value(p, "city") && (
            <span>
              <MapPin size={16} />
              {value(p, "city")}
            </span>
          )}
        </div>
        <p className="profile-bio">
          {value(p, "bio") || "Лучшие истории начинаются с «привет»."}
        </p>
        <div className="tags">
          {p.interests.map((i) => (
            <span
              key={i}
              className={common.includes(i) ? "common" : ""}
              title={common.includes(i) ? "Ваш общий интерес" : undefined}
            >
              {common.includes(i) && <Heart size={12} aria-hidden="true" />}
              {i}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
