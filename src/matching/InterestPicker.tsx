import { Check } from "lucide-react";
const emoji: Record<string, string> = {
  Книги: "📚",
  Музыка: "🎧",
  Психология: "🧠",
  Кино: "🎬",
  Путешествия: "🧳",
  Кофе: "☕",
  Спорт: "🏃",
  Игры: "🎮",
  Природа: "🌿",
  Искусство: "🎨",
  Технологии: "💻",
  Кулинария: "🍜",
  Фотография: "📸",
};
export function InterestPicker({
  items,
  selected,
  onChange,
  disabled = false,
}: {
  items: string[];
  selected: string[];
  onChange: (s: string[]) => void;
  disabled?: boolean;
}) {
  return (
    <div className="interest-picker" aria-label="Выбор интересов">
      {items.map((i) => (
        <button
          type="button"
          key={i}
          aria-pressed={selected.includes(i)}
          disabled={
            disabled || (!selected.includes(i) && selected.length >= 10)
          }
          onClick={() =>
            onChange(
              selected.includes(i)
                ? selected.filter((x) => x !== i)
                : [...selected, i],
            )
          }
        >
          <span aria-hidden="true">{emoji[i] ?? "✨"}</span>
          {i}
          {selected.includes(i) && <Check size={15} />}
        </button>
      ))}
    </div>
  );
}
