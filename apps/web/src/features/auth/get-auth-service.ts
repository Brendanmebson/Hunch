import { appConfig } from '@/lib/config';
import { getBrowserSupabase } from '@/lib/supabase/browser';
import type { AuthService } from './auth-service';
import { createDemoAuthService } from './demo-auth-service';
import { createSupabaseAuthService } from './supabase-auth-service';

let authService: AuthService | null = null;

/** The browser's auth service: demo sign-in on seed data, Supabase Auth otherwise. */
export const getAuthService = (): AuthService => {
  authService ??=
    appConfig.dataSource === 'seed'
      ? createDemoAuthService()
      : createSupabaseAuthService(getBrowserSupabase(appConfig.supabase));
  return authService;
};
