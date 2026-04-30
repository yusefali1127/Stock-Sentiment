import { useFavourites } from "../assets/hooks/useFavourites";
import { renderHook, act } from "@testing-library/react";

// Clear localStorage before each test for isolation
beforeEach(() => localStorage.clear());

const stock = { symbol: 'AAPL', name: 'Apple Inc', price: 130, currency: 'USD' };

test('starts with empty favourites', () => {
  const { result } = renderHook(() => useFavourites());
  expect(result.current.favourites).toEqual([]);
});

test('toggle adds a stock', () => {
  const { result } = renderHook(() => useFavourites());
  act(() => result.current.toggle(stock));
  expect(result.current.isFavourite('AAPL')).toBe(true);
});

test('toggle removes a stock already in favourites', () => {
  const { result } = renderHook(() => useFavourites());
  act(() => result.current.toggle(stock));
  act(() => result.current.toggle(stock));
  expect(result.current.isFavourite('AAPL')).toBe(false);
});

test('persists to localStorage', () => {
  const { result } = renderHook(() => useFavourites());
  act(() => result.current.toggle(stock));
  const stored = JSON.parse(localStorage.getItem('favourites'));
  expect(stored[0].symbol).toBe('AAPL');
});