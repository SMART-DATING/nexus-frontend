import type { Profile } from "../shared/api";
export function conversationStarters(me: Profile, other: Profile): string[] {
  const common = other.interests.filter((i) => me.interests.includes(i));
  const prompts: Record<string, string> = {
    Музыка: "Какую песню ты сейчас слушаешь на повторе?",
    Кофе: "Кофе с собой на прогулку или уютная кофейня?",
    Кино: "Какой фильм посоветуешь на вечер?",
    Путешествия: "Куда бы ты отправился на выходные?",
    Книги: "Какая книга тебя недавно зацепила?",
    Игры: "Во что сыграем: настолки или видеоигры?",
  };
  const specific = common.map((interest) => prompts[interest]).filter(Boolean);
  return [
    ...new Set([
      ...specific,
      "Как выглядит твой идеальный выходной?",
      "Что хорошего случилось у тебя на этой неделе?",
    ]),
  ].slice(0, 3);
}
