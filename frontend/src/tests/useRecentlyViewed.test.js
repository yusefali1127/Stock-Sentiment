import { useRecentlyViewed } from "../assets/hooks/useRecentlyViewed";
import { renderHook, act } from "@testing-library/react";

// Clear localStorage before each test for isolation
beforeEach(() => localStorage.clear());

test('adds stock to recently viewed', () => {
  const { result } = renderHook(() => useRecentlyViewed());
  act(() => result.current.addRecentStock({ symbol: 'TSLA', name: 'Tesla' }));
  expect(result.current.recentlyViewed[0].symbol).toBe('TSLA');
});

test('deduplicates - moves existing stock to front', () => {
  const { result } = renderHook(() => useRecentlyViewed());
  act(() => result.current.addRecentStock({ symbol: 'AAPL' }));
  act(() => result.current.addRecentStock({ symbol: 'TSLA' }));
  act(() => result.current.addRecentStock({ symbol: 'AAPL' }));
  expect(result.current.recentlyViewed[0].symbol).toBe('AAPL');
  expect(result.current.recentlyViewed.length).toBe(2);
});

test('respects limit of 8', () => {
  const { result } = renderHook(() => useRecentlyViewed());
  // 8 stocks
  ['A','B','C','D','E','F','G','H'].forEach(s => {
    act(() => result.current.addRecentStock({ symbol: s }));
  });
  expect(result.current.recentlyViewed.length).toBe(8);
});