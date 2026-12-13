import { afterEach, expect, it, vi } from "vitest";
import {
  cleanup,
  render,
  screen,
  within,
  waitFor,
  act,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PublicHome } from "./PublicHome";
import { installDialogMock } from "../shared/testDialog";
installDialogMock();
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  history.replaceState(null, "", "/");
});
it("demonstrates visibility without changing an account or starting signup", async () => {
  const auth = vi.fn();
  render(<PublicHome onAuth={auth} onPrivacy={vi.fn()} />);
  const toggle = screen.getByRole("switch", { name: "Показывать город" });
  expect(toggle.getAttribute("aria-checked")).toBe("true");
  await userEvent.click(toggle);
  expect(screen.getByText("Город скрыт")).toBeTruthy();
  expect(toggle.getAttribute("aria-checked")).toBe("false");
  await userEvent.click(toggle);
  expect(screen.getByText("Москва · видно в анкете")).toBeTruthy();
  expect(auth).not.toHaveBeenCalled();
});
it("explains interests and reciprocal photos without starting signup or saving example answers", async () => {
  const auth = vi.fn();
  render(<PublicHome onAuth={auth} onPrivacy={vi.fn()} />);
  await userEvent.click(screen.getByRole("button", { name: "Музыка" }));
  expect(
    screen.getByRole("heading", { name: "Что у тебя сейчас на повторе?" }),
  ).toBeTruthy();
  const example = screen.getByRole("button", { name: "Инди" });
  await userEvent.click(example);
  expect(example.getAttribute("aria-pressed")).toBe("true");
  await userEvent.click(
    screen.getByRole("button", { name: "Пример: 4 своих фото" }),
  );
  expect(
    screen.getByRole("heading", {
      name: "Четыре фотографии? Значит, четыре у каждого.",
    }),
  ).toBeTruthy();
  expect(auth).not.toHaveBeenCalled();
  await userEvent.click(
    screen.getAllByRole("button", { name: "Найти свою волну" })[0],
  );
  expect(auth).toHaveBeenCalledWith(false);
});

it("opens help only on request and keeps the destination chapter heading in view", async () => {
  const scroll = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  const privacy = vi.fn();
  render(<PublicHome onAuth={vi.fn()} onPrivacy={privacy} />);
  expect(screen.queryByRole("dialog")).toBeNull();
  const chapter = document
    .getElementById("explore")!
    .closest(".landing-screen")!;
  vi.spyOn(chapter, "getBoundingClientRect").mockReturnValue({
    top: 500,
  } as DOMRect);
  await userEvent.click(
    screen.getByRole("link", { name: "Попробовать разговор о музыке" }),
  );
  expect(
    screen.getByRole("heading", { name: "Что у тебя сейчас на повторе?" }),
  ).toBeTruthy();
  await waitFor(() =>
    expect(scroll).toHaveBeenCalledWith(
      expect.objectContaining({ top: 500, behavior: "instant" }),
    ),
  );
  expect(location.hash).toBe("#explore");
  await userEvent.click(
    screen.getByRole("button", { name: "Открыть помощь Некса" }),
  );
  const help = within(
    screen.getByRole("dialog", { name: "Некс поможет разобраться" }),
  );
  await userEvent.click(
    help.getByRole("button", { name: /Как открываются фотографии/ }),
  );
  await waitFor(() => expect(location.hash).toBe("#photos"));
  expect(screen.queryByRole("dialog")).toBeNull();
  await userEvent.click(screen.getByRole("button", { name: "Спросить Некса" }));
  await userEvent.click(
    screen.getByRole("button", { name: /Что увидят другие/ }),
  );
  expect(privacy).toHaveBeenCalledOnce();
  expect(screen.queryByRole("dialog")).toBeNull();
});

it("returns focus to the help trigger after closing and never reopens automatically", async () => {
  render(<PublicHome onAuth={vi.fn()} onPrivacy={vi.fn()} />);
  const trigger = screen.getByRole("button", { name: "Открыть помощь Некса" });
  await userEvent.click(trigger);
  await userEvent.click(screen.getByRole("button", { name: "Закрыть окно" }));
  expect(document.activeElement).toBe(trigger);
  expect(screen.queryByRole("dialog")).toBeNull();
});

it("animates FAQ state while keeping closed answers out of keyboard and accessible navigation", async () => {
  render(<PublicHome onAuth={vi.fn()} onPrivacy={vi.fn()} />);
  const button = screen.getByRole("button", {
    name: "Кто видит ответы на тесты?",
  });
  const answer = document.getElementById(
    button.getAttribute("aria-controls")!,
  )!;
  expect(button.getAttribute("aria-expanded")).toBe("false");
  expect(answer.hasAttribute("inert")).toBe(true);
  expect(
    screen.queryByRole("region", { name: "Кто видит ответы на тесты?" }),
  ).toBeNull();
  button.focus();
  await userEvent.keyboard("{Enter}");
  expect(
    screen.getByRole("region", { name: "Кто видит ответы на тесты?" }),
  ).toBe(answer);
  expect(button.getAttribute("aria-expanded")).toBe("true");
  expect(answer.hasAttribute("inert")).toBe(false);
  await userEvent.keyboard(" ");
  expect(button.getAttribute("aria-expanded")).toBe("false");
  expect(answer.hasAttribute("inert")).toBe(true);
});

it("keeps only one FAQ answer open and describes a match without queue internals", async () => {
  render(<PublicHome onAuth={vi.fn()} onPrivacy={vi.fn()} />);
  const first = screen.getByRole("button", {
    name: "Кто видит ответы на тесты?",
  });
  await userEvent.click(first);
  const last = screen.getByRole("button", {
    name: "Что происходит после лайка?",
  });
  await userEvent.click(last);
  expect(first.getAttribute("aria-expanded")).toBe("false");
  expect(
    document.querySelectorAll('.faq-answer[aria-hidden="false"]'),
  ).toHaveLength(1);
  const answer = screen.getByRole("region", {
    name: "Что происходит после лайка?",
  });
  expect(answer.textContent).toContain("появится чат");
  expect(answer.textContent).not.toMatch(/уровни|Пропущенные|повторно/);
});

it("uses the chosen photo count in both parts of the headline", async () => {
  render(<PublicHome onAuth={vi.fn()} onPrivacy={vi.fn()} />);
  for (const [count, title] of [
    [1, "Одна фотография? Значит, одна у каждого."],
    [3, "Три фотографии? Значит, три у каждого."],
    [6, "Шесть фотографий? Значит, шесть у каждого."],
  ] as const) {
    await userEvent.click(
      screen.getByRole("button", { name: `Пример: ${count} своих фото` }),
    );
    expect(screen.getByRole("heading", { name: title })).toBeTruthy();
  }
});

it("closes a FAQ answer after its card leaves the viewport and keeps it closed on return", async () => {
  let notify: ((entries: { isIntersecting: boolean }[]) => void) | undefined;
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(
        private callback: (entries: { isIntersecting: boolean }[]) => void,
      ) {}
      observe(target: Element) {
        if (target.matches(".landing-faq-item")) notify = this.callback;
      }
      unobserve() {}
      disconnect() {}
    },
  );
  render(<PublicHome onAuth={vi.fn()} onPrivacy={vi.fn()} />);
  const question = screen.getByRole("button", {
    name: "Как проверяют анкеты?",
  });
  await userEvent.click(question);
  expect(question.getAttribute("aria-expanded")).toBe("true");
  act(() => notify!([{ isIntersecting: true }]));
  expect(question.getAttribute("aria-expanded")).toBe("true");
  act(() => notify!([{ isIntersecting: false }]));
  expect(question.getAttribute("aria-expanded")).toBe("false");
  act(() => notify!([{ isIntersecting: true }]));
  expect(question.getAttribute("aria-expanded")).toBe("false");
});
