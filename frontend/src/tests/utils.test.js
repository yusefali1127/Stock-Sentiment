import { getCurrencySymbol, getAvatarColour } from '../assets/utils';

test('getCurrencySymbol returns $ for USD', () => {
  expect(getCurrencySymbol('USD')).toBe('$');
});

test('getCurrencySymbol returns code for unknown currency', () => {
  expect(getCurrencySymbol('XYZ')).toBe('XYZ');
});

test('getAvatarColour returns same colour for same symbol', () => {
  expect(getAvatarColour('AAPL')).toBe(getAvatarColour('AAPL'));
});

test('getAvatarColour returns a valid hex colour', () => {
  expect(getAvatarColour('TSLA')).toMatch(/^#[0-9a-f]{6}$/i);
});