import { afterEach, expect, it, vi } from "vitest";
import { renderHook, act, cleanup } from "@testing-library/react";
import { useQuizReminder } from "./useQuizReminder";
import type { User } from "../shared/api";
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  sessionStorage.clear();
  localStorage.clear();
});
it("reminds only after the due date and defers dismissals per account for ten minutes", () => {
  vi.useFakeTimers();
  const hour = 3600000;
  const next = {
    id: "social",
    title: "Общение",
    availableAt: new Date(Date.now() + hour).toISOString(),
  };
  const { result, rerender } = renderHook(
    (id) =>
      useQuizReminder({
        id,
        profile: { quizProgress: { completed: 1, next } },
      } as User),
    { initialProps: 1 },
  );
  const advance = (ms: number) =>
    act(() => {
      vi.advanceTimersByTime(ms);
    });
  advance(hour - 1);
  expect(result.current.pending).toBe(false);
  advance(1);
  expect(result.current.pending).toBe(true);
  act(() => result.current.dismiss());
  advance(30000);
  expect(result.current.pending).toBe(false);
  rerender(2);
  advance(30000);
  expect(result.current.pending).toBe(true);
  rerender(1);
  advance(600000 - 60001);
  expect(result.current.pending).toBe(false);
  advance(1);
  expect(result.current.pending).toBe(true);
});

it("offers the first test immediately after signup and stops when finished or moderating", () => {
  vi.useFakeTimers();
  sessionStorage.setItem("nexus-just-registered", "41");
  const next = {
    id: "leisure",
    title: "Вечер",
    availableAt: new Date(0).toISOString(),
  };
  const { result, rerender } = renderHook(
    ({ done, moderator }) =>
      useQuizReminder({
        id: 41,
        moderator,
        profile: {
          quizProgress: { completed: done ? 3 : 0, next: done ? null : next },
        },
      } as User),
    { initialProps: { done: false, moderator: false } },
  );
  act(() => {
    vi.advanceTimersByTime(0);
  });
  expect(result.current.pending).toBe(true);
  rerender({ done: true, moderator: false });
  act(() => {
    vi.advanceTimersByTime(600000);
  });
  expect(result.current.pending).toBe(false);
  rerender({ done: false, moderator: true });
  act(() => {
    vi.advanceTimersByTime(600000);
  });
  expect(result.current.pending).toBe(false);
});
