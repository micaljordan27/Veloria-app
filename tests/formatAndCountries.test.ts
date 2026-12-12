import { describe, expect, test } from 'bun:test';
import {
  getCountry,
  hydrateCountries,
  isValidNationalPhone,
  isValidPostcode,
  normalizePostcode,
} from '../src/config/countries';
import { fmtTime, money, moneyShort, setActiveCountry } from '../src/services/format';

describe('country config and localization formatters', () => {
  test('formats Indian currency with lakh grouping and short units', () => {
    setActiveCountry('IN');
    const inCfg = getCountry('IN');
    expect(money(1499, inCfg)).toBe('₹1,499');
    expect(moneyShort(125000, inCfg)).toBe('₹1.3L');
    expect(isValidNationalPhone('9812345001', inCfg)).toBe(true);
    expect(isValidNationalPhone('123', inCfg)).toBe(false);
    expect(isValidPostcode('400053', inCfg)).toBe(true);
    expect(isValidPostcode('000000', inCfg)).toBe(false);
  });

  test('handles UK postcode normalization and 24h time formatting', () => {
    const gbCfg = getCountry('GB');
    expect(normalizePostcode(' ec2a 3pt ', gbCfg)).toBe('EC2A 3PT');
    expect(isValidPostcode('EC2A 3PT', gbCfg)).toBe(true);

    setActiveCountry('IN');
    expect(fmtTime('14:30')).toBe('2:30 PM');

    hydrateCountries([{ code: 'DE', name: 'Germany', timeFormat: '24h', currency: { code: 'EUR', symbol: '€', locale: 'de-DE' } }]);
    setActiveCountry('DE');
    expect(fmtTime('14:30')).toBe('14:30');
    setActiveCountry('IN');
  });
});
