import { useBlacklist } from "../assets/hooks/useBlacklist";
import { renderHook, act } from "@testing-library/react";

// Clear localStorage before each test for isolation
beforeEach(() => localStorage.clear());

test('adds domain to blacklist', () => {
  const { result } = renderHook(() => useBlacklist());
  act(() => result.current.addToBlacklist('example.com'));
  expect(result.current.blacklist).toContain('example.com');
});

test('does not add duplicate domains', () => {
  const { result } = renderHook(() => useBlacklist());
  act(() => result.current.addToBlacklist('example.com'));
  act(() => result.current.addToBlacklist('example.com'));
  expect(result.current.blacklist.length).toBe(1);
});

test('persists to localStorage', () => {
  const { result } = renderHook(() => useBlacklist());
  act(() => result.current.addToBlacklist('example.com'));
  const stored = JSON.parse(localStorage.getItem('blacklist'));
  expect(stored).toContain('example.com');
});