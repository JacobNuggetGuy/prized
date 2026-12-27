import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import type { DemoCatalog, FormKind } from './demo-fixtures';

export type Appearance = 'system' | 'light' | 'dark';

export type DemoRequest = { id: string; kind: FormKind; details: string };

export type DemoActivity = {
  appearance: Appearance;
  leader: boolean;
  training: boolean;
  tasks: Record<string, boolean>;
  claimed: string[];
  purchases: string[];
  balance: number;
  requests: DemoRequest[];
  likes: string[];
};

export type DemoSnapshot = { active: boolean; catalog: DemoCatalog; activity: DemoActivity };

export type DemoAction =
  | { type: 'task' | 'reaction'; key: string; value: boolean }
  | { type: 'claim' | 'purchase'; key: string }
  | { type: 'request'; id: string; value: FormKind; details: string }
  | { type: 'training' }
  | { type: 'leader'; value: boolean }
  | { type: 'appearance'; value: Appearance };

const url = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim();
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
const validUrl = url && (/^https:\/\/[a-z\d.-]+\/?$/i.test(url) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?\/?$/.test(url));

export const demoCloudConfigured = Boolean(url || key);
const client = validUrl && key ? createClient(url, key, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
    storageKey: `prized-demo-${new URL(url).host.replace(/[^a-z0-9._-]/gi, '-')}`,
    ...(Platform.OS === 'web' ? {} : {
      storage: {
        getItem: SecureStore.getItemAsync,
        setItem: SecureStore.setItemAsync,
        removeItem: SecureStore.deleteItemAsync,
      },
    }),
  },
}) : null;

export function setCloudForeground(active: boolean) {
  if (!client || Platform.OS === 'web') return;
  if (active) void client.auth.startAutoRefresh();
  else void client.auth.stopAutoRefresh();
}

function requireClient() {
  if (!client) throw new Error('Set the Supabase project URL and publishable key together.');
  return client;
}

function explainFailure(error: { code?: string }) {
  if (error.code === 'PGRST202') {
    return 'The Prized SQL migration hasn’t been installed in this Supabase project yet.';
  }
  if (error.code === 'anonymous_provider_disabled') {
    return 'Enable anonymous sign-ins in the Prized demo Supabase project to continue.';
  }
  return 'Prized couldn’t sync with Supabase. Check the connection and try again.';
}

async function call(
  name: 'prized_demo_load' | 'prized_demo_open' | 'prized_demo_reset' | 'prized_demo_apply',
  action?: DemoAction,
): Promise<DemoSnapshot> {
  const { data, error } = await requireClient().rpc(name, action ? { p_action: action } : {});
  if (error) throw new Error(explainFailure(error));
  if (!data?.catalog?.checklists || !data?.activity || typeof data.active !== 'boolean') {
    throw new Error('The Prized demo catalog is missing or incomplete in Supabase.');
  }
  return data as DemoSnapshot;
}

export async function loadCloudDemo() {
  const { data, error } = await requireClient().auth.getSession();
  if (error) throw new Error(explainFailure(error));
  return data.session ? call('prized_demo_load') : null;
}

export async function openCloudDemo() {
  const auth = requireClient().auth;
  const { data, error } = await auth.getSession();
  if (error) throw new Error(explainFailure(error));
  if (!data.session) {
    const result = await auth.signInAnonymously();
    if (result.error) throw new Error(explainFailure(result.error));
  }
  return call('prized_demo_open');
}

export function resetCloudDemo() {
  return call('prized_demo_reset');
}

export function applyCloudDemo(action: DemoAction) {
  return call('prized_demo_apply', action);
}
