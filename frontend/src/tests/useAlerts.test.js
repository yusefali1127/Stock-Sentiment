import { useAlerts } from "../assets/hooks/useAlerts";
import { renderHook, act } from "@testing-library/react";

// Clear localStorage before each test for isolation
beforeEach(() => localStorage.clear());

test('addAlert adds an alert with correct fields', () => {
  const { result } = renderHook(() => useAlerts());
  act(() => result.current.addAlert('AAPL', 130, 'above', '$'));
  expect(result.current.alerts[0].symbol).toBe('AAPL');
  expect(result.current.alerts[0].type).toBe('above');
});

test('removeAlert removes by id', () => {
  const { result } = renderHook(() => useAlerts());
  act(() => result.current.addAlert('AAPL', 130, 'above', '$'));
  const id = result.current.alerts[0].id;
  act(() => result.current.removeAlert(id));
  expect(result.current.alerts.length).toBe(0);
});