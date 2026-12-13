import { afterEach, expect, it, vi } from "vitest";
import { render, screen, cleanup, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MatchingSetup } from "./MatchingSetup";
import { api, type User } from "../shared/api";
vi.mock("../shared/api", async (orig) => ({
  ...(await orig<typeof import("../shared/api")>()),
  api: vi.fn(),
}));
afterEach(() => {
  cleanup();
  vi.mocked(api).mockReset();
});
const me: User = {
  id: 1,
  email: "a@b.test",
  profile: {
    userId: 1,
    properties: ["display_name", "city", "birth_date", "bio"].map((name) => ({
      name,
      value: "",
      visible: true,
    })),
    interests: [],
  },
  preferences: { minAge: 18, maxAge: 50 },
};
const entry = {
  quiz: {
    id: "social",
    title: "Общение",
    description: "Тест",
    questions: [
      { id: "first", text: "Как?", options: ["Так", "Иначе"] },
      { id: "second", text: "Когда?", options: ["Сейчас", "Потом"] },
    ],
  },
  answers: {},
  completedAt: null,
};
function mount() {
  const saved = vi.fn().mockResolvedValue(null);
  render(<MatchingSetup user={me} interests={["Музыка"]} onSaved={saved} />);
  return saved;
}
const click = async (name: string | RegExp) =>
  userEvent.click(await screen.findByRole("button", { name }));
it("keeps local choices, saves only full tests, retries and supports retakes", async () => {
  vi.mocked(api)
    .mockResolvedValueOnce([entry])
    .mockRejectedValueOnce(new Error("Нет связи"))
    .mockResolvedValue(undefined);
  const saved = mount();
  await click(/Начать/);
  expect(
    (screen.getByRole("button", { name: "Дальше" }) as HTMLButtonElement)
      .disabled,
  ).toBe(true);
  await click("Так");
  await click("Дальше");
  await click("Назад");
  await click("Иначе");
  await click("Дальше");
  await click("Сейчас");
  expect(api).toHaveBeenCalledTimes(1);
  await click("Сохранить ответы");
  expect((await screen.findByRole("alert")).textContent).toBe("Нет связи");
  expect(saved).not.toHaveBeenCalled();
  await click("Сохранить ответы");
  expect(api).toHaveBeenLastCalledWith("/quizzes/me/social", "PUT", {
    answers: { first: 1, second: 0 },
  });
  expect(saved).toHaveBeenCalledOnce();
  await click(/Пройти заново/);
  expect(
    screen.getByRole("button", { name: "Иначе" }).getAttribute("aria-pressed"),
  ).toBe("true");
});
it("allows selecting interests independently of quizzes", async () => {
  vi.mocked(api).mockResolvedValueOnce([entry]).mockResolvedValue(undefined);
  const saved = mount();
  await click("Музыка");
  await click("Сохранить интересы");
  await waitFor(() => expect(saved).toHaveBeenCalledOnce());
  expect(api).toHaveBeenLastCalledWith("/profiles/me", "PUT", {
    properties: me.profile.properties,
    interests: ["Музыка"],
  });
});

it("opens the first missing question after the catalogue expands", async () => {
  vi.mocked(api)
    .mockResolvedValueOnce([{ ...entry, answers: { first: 1 } }])
    .mockResolvedValue(undefined);
  mount();
  await click(/Начать/);
  expect(await screen.findByText("Когда?")).toBeTruthy();
  await click("Сейчас");
  await click("Сохранить ответы");
  expect(api).toHaveBeenLastCalledWith("/quizzes/me/social", "PUT", {
    answers: { first: 1, second: 0 },
  });
});
