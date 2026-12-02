import { describe, expect, it } from 'vitest';
import { ConfigError, readConfig } from '../src';

describe('readConfig', () => {
  it('defaults to seed data with payments and the football API off', () => {
    expect(readConfig({})).toEqual({ dataSource: 'seed', features: { payments: false, footballApi: false } });
  });

  it('turns feature flags on with true or 1', () => {
    expect(
      readConfig({ NEXT_PUBLIC_HUNCH_PAYMENTS_ENABLED: 'true', NEXT_PUBLIC_HUNCH_FOOTBALL_API_ENABLED: '1' })
        .features,
    ).toEqual({
      payments: true,
      footballApi: true,
    });
  });

  it('ignores padding around flag values and an empty data source', () => {
    expect(
      readConfig({ NEXT_PUBLIC_HUNCH_PAYMENTS_ENABLED: ' true ', NEXT_PUBLIC_HUNCH_DATA_SOURCE: '   ' }),
    ).toEqual({
      dataSource: 'seed',
      features: { payments: true, footballApi: false },
    });
  });

  it('needs the Supabase URL and key for the supabase source', () => {
    expect(() => readConfig({ NEXT_PUBLIC_HUNCH_DATA_SOURCE: 'supabase' })).toThrow(ConfigError);
    expect(
      readConfig({
        NEXT_PUBLIC_HUNCH_DATA_SOURCE: 'supabase',
        NEXT_PUBLIC_SUPABASE_URL: 'http://localhost:54321',
        NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_test',
      }),
    ).toMatchObject({ dataSource: 'supabase', supabase: { url: 'http://localhost:54321' } });
  });

  it('rejects unknown data sources', () => {
    expect(() => readConfig({ NEXT_PUBLIC_HUNCH_DATA_SOURCE: 'firebase' })).toThrow(/seed" or "supabase/);
  });
});
