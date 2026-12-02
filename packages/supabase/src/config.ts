import type { SupabaseClient } from '@supabase/supabase-js';

/**
 * The Postgres schema Hunch's tables live in. Hunch can share a Supabase project with
 * other apps, so it keeps out of `public`. Pass as `db: { schema }` to every client.
 */
export const HUNCH_DB_SCHEMA = 'hunch';

/**
 * A Supabase client set up for Hunch's schema. The database is untyped (no generated
 * types yet), which is what plain `SupabaseClient` means too.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type HunchSupabaseClient = SupabaseClient<any, typeof HUNCH_DB_SCHEMA>;

export type SupabaseConnection = { readonly url: string; readonly publishableKey: string };

export type HunchConfig =
  | { readonly dataSource: 'seed'; readonly features: FeatureFlags }
  | {
      readonly dataSource: 'supabase';
      readonly supabase: SupabaseConnection;
      readonly features: FeatureFlags;
    };

export type DataSourceKind = HunchConfig['dataSource'];

export type FeatureFlags = {
  /** Paystack checkout and webhook. Off until real keys are set. */
  readonly payments: boolean;
  /** Football data API sync. Off until a provider key is set. */
  readonly footballApi: boolean;
};

export type ConfigEnv = Readonly<Record<string, string | undefined>>;

export class ConfigError extends Error {
  override readonly name = 'ConfigError';
}

const isEnabled = (value: string | undefined): boolean => {
  const normalised = value?.trim();
  return normalised === 'true' || normalised === '1';
};

const required = (env: ConfigEnv, key: string): string => {
  const value = env[key]?.trim();
  if (!value) throw new ConfigError(`${key} is required when NEXT_PUBLIC_HUNCH_DATA_SOURCE=supabase`);
  return value;
};

/**
 * Reads the app config from environment variables, once, at startup.
 * Seed data is the default, so the app runs with no keys at all.
 */
export const readConfig = (env: ConfigEnv): HunchConfig => {
  const features: FeatureFlags = {
    payments: isEnabled(env.NEXT_PUBLIC_HUNCH_PAYMENTS_ENABLED),
    footballApi: isEnabled(env.NEXT_PUBLIC_HUNCH_FOOTBALL_API_ENABLED),
  };
  const source = env.NEXT_PUBLIC_HUNCH_DATA_SOURCE?.trim() || 'seed';
  if (source === 'seed') return { dataSource: 'seed', features };
  if (source === 'supabase') {
    return {
      dataSource: 'supabase',
      features,
      supabase: {
        url: required(env, 'NEXT_PUBLIC_SUPABASE_URL'),
        publishableKey: required(env, 'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY'),
      },
    };
  }
  throw new ConfigError(`NEXT_PUBLIC_HUNCH_DATA_SOURCE must be "seed" or "supabase", got "${source}"`);
};
