import { useEffect, useState } from "react";
import { WaveGuide } from "../shared/WaveGuide";
const topics = [
  {
    name: "Книги",
    activity: "reading",
    icon: "📚",
    question: "Какая история осталась с тобой надолго?",
    options: ["Фантастика", "Детектив", "Роман"],
    detail:
      "Важен не только жанр. Иногда объединяет то, что вы замечаете в одной истории.",
  },
  {
    name: "Музыка",
    activity: "music",
    icon: "🎧",
    question: "Что у тебя сейчас на повторе?",
    options: ["Инди", "Электроника", "Любимый рок"],
    detail:
      "Один трек может стать началом разговора. Спроси, что сейчас звучит в наушниках.",
  },
  {
    name: "Природа",
    activity: "nature",
    icon: "🌿",
    question: "Где получается выдохнуть?",
    options: ["В горах", "У воды", "В парке"],
    detail:
      "За интересом стоят ритм жизни и любимые моменты. О них и стоит рассказать.",
  },
  {
    name: "Общение",
    activity: "chat",
    icon: "💬",
    question: "С какими людьми тебе хорошо?",
    options: ["С любопытными", "Со спокойными", "С весёлыми"],
    detail:
      "Иногда достаточно похожего чувства юмора или любви к долгим разговорам.",
  },
] as const;
export function LandingExplore({ topicIndex = 0 }: { topicIndex?: number }) {
  const [selected, setSelected] = useState(topicIndex);
  const [choice, setChoice] = useState("");
  useEffect(() => setSelected(topicIndex), [topicIndex]);
  useEffect(() => setChoice(""), [selected]);
  const topic = topics[selected];
  return (
    <section
      id="explore"
      className="landing-explore"
      aria-labelledby="explore-title"
    >
      <div className="landing-section-heading">
        <span className="eyebrow">БОЛЬШЕ, ЧЕМ СПИСОК ИНТЕРЕСОВ</span>
        <h2 id="explore-title">
          За словом «музыка»
          <br />
          может быть целый мир.
        </h2>
        <p>
          Nexus начинает с простого и помогает рассказать чуть больше. Выбери
          тему и попробуй, как выглядит знакомство с Нексом.
        </p>
      </div>
      <div className="explore-interaction" id="explore-example">
        <div
          className="explore-topics"
          role="group"
          aria-label="Пример теста по интересам"
        >
          {topics.map((t, i) => (
            <button
              type="button"
              key={t.name}
              aria-pressed={selected === i}
              onClick={() => setSelected(i)}
            >
              <span aria-hidden="true">{t.icon}</span>
              {t.name}
            </button>
          ))}
        </div>
        <div className="explore-demo" key={topic.name}>
          <div>
            <span className="demo-caption">
              Пример теста · ответы не сохраняются
            </span>
            <WaveGuide activity={topic.activity}>
              <h3>{topic.question}</h3>
              <p>Выбери один вариант. Ответ можно изменить.</p>
            </WaveGuide>
            <div
              className="explore-topics"
              role="group"
              aria-label="Пример ответа"
            >
              {topic.options.map((option) => (
                <button
                  type="button"
                  key={option}
                  aria-pressed={option === choice}
                  onClick={() => setChoice(option)}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
          <aside>
            <span className="meaning-orbit" aria-hidden="true">
              <i>✦</i>
              <b>♡</b>
              <i>✧</i>
            </span>
            <h3>Общее — глубже галочек</h3>
            <p>{topic.detail}</p>
          </aside>
        </div>
      </div>
    </section>
  );
}
