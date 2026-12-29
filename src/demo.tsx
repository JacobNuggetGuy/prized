import { randomUUID } from 'expo-crypto';
import { createContext, type ReactNode, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AppState, useColorScheme } from 'react-native';
import { successHaptic } from './haptics';
import {
  applyCloudDemo, demoCloudConfigured, loadCloudDemo, openCloudDemo, resetCloudDemo, setCloudForeground,
  type Appearance, type DemoAction, type DemoActivity, type DemoSnapshot,
} from './demo-backend';
import { demoCatalog, type FormKind } from './demo-fixtures';

export { demoPin, forms, groups, phases, taskKey, type FormKind, type Group, type Phase } from './demo-fixtures';
export type { Appearance } from './demo-backend';

type Demo = ReturnType<typeof useDemoState>;
const DemoContext = createContext<Demo | null>(null);

function initialSnapshot(): DemoSnapshot {
  return {
    active: false,
    catalog: demoCatalog,
    activity: {
      appearance: 'system', tasks: demoCatalog.initialTasks, claimed: [], purchases: [],
      balance: demoCatalog.openingBalance, requests: [], likes: [], training: false, leader: false,
    },
  };
}

function applyLocalAction(snapshot: DemoSnapshot, action: DemoAction): DemoSnapshot {
  const { catalog, activity } = snapshot;
  let next = activity;
  switch (action.type) {
    case 'task':
      next = { ...activity, tasks: { ...activity.tasks, [action.key]: action.value } };
      break;
    case 'claim':
      if (!activity.claimed.includes(action.key)) {
        next = { ...activity, claimed: [...activity.claimed, action.key] };
      }
      break;
    case 'purchase': {
      const reward = catalog.rewards.find((item) => item.title === action.key);
      if (reward && !activity.purchases.includes(action.key) && activity.balance >= reward.value) {
        next = { ...activity, balance: activity.balance - reward.value, purchases: [...activity.purchases, action.key] };
      }
      break;
    }
    case 'request':
      if (!activity.requests.some((item) => item.id === action.id)) {
        next = { ...activity, requests: [...activity.requests, { id: action.id, kind: action.value, details: action.details }] };
      }
      break;
    case 'reaction':
      next = { ...activity, likes: action.value
        ? [...new Set([...activity.likes, action.key])] : activity.likes.filter((id) => id !== action.key) };
      break;
    case 'training':
      next = { ...activity, training: true };
      break;
    case 'appearance':
      next = { ...activity, appearance: action.value };
      break;
    case 'leader':
      next = { ...activity, leader: action.value };
      break;
  }
  return { ...snapshot, activity: next };
}

function useDemoState() {
  const [snapshot, setSnapshot] = useState(initialSnapshot);
  const current = useRef(snapshot);
  const queue = useRef<Promise<void>>(Promise.resolve());
  const [starting, setStarting] = useState(demoCloudConfigured);
  const [pending, setPending] = useState(0);
  const [syncError, setSyncError] = useState<string | null>(null);
  const systemScheme = useColorScheme();
  const { appearance } = snapshot.activity;
  const dark = appearance === 'system' ? systemScheme === 'dark' : appearance === 'dark';

  const update = useCallback((next: DemoSnapshot) => {
    current.current = next;
    setSnapshot(next);
  }, []);

  const sync = useCallback((work: () => Promise<DemoSnapshot | null>) => {
    setPending((count) => count + 1);
    const result = queue.current.then(async () => {
      try {
        const next = await work();
        if (next) update(next);
        setSyncError(null);
        return true;
      } catch (error) {
        setSyncError(error instanceof Error ? error.message : 'Prized couldn’t sync. Try again.');
        return false;
      } finally {
        setPending((count) => count - 1);
      }
    });
    queue.current = result.then(() => {});
    return result;
  }, [update]);

  const refresh = useCallback(() => demoCloudConfigured ? sync(loadCloudDemo) : Promise.resolve(true), [sync]);

  useEffect(() => {
    if (!demoCloudConfigured) return;
    let live = true;
    void refresh().finally(() => { if (live) setStarting(false); });
    setCloudForeground(AppState.currentState === 'active');
    const subscription = AppState.addEventListener('change', (state) => {
      setCloudForeground(state === 'active');
      if (state === 'active') void refresh();
    });
    return () => {
      live = false;
      subscription.remove();
      setCloudForeground(false);
    };
  }, [refresh]);

  function action(create: (state: DemoActivity) => DemoAction) {
    return sync(async () => {
      const change = create(current.current.activity);
      return demoCloudConfigured ? applyCloudDemo(change) : applyLocalAction(current.current, change);
    });
  }

  function toggleTask(key: string, checklist: readonly string[] = []) {
    let completesChecklist = false;
    return action((state) => {
      const value = !state.tasks[key];
      completesChecklist = value && checklist.includes(key) && checklist.every((task) => task === key || state.tasks[task]);
      return { type: 'task', key, value };
    }).then((saved) => {
      if (saved && completesChecklist) successHaptic();
      return saved;
    });
  }

  return {
    ...snapshot.activity,
    catalog: snapshot.catalog,
    signedIn: snapshot.active,
    starting,
    syncing: pending > 0,
    syncError,
    refresh,
    cloudEnabled: demoCloudConfigured,
    dark,
    signIn: () => sync(async () => demoCloudConfigured ? openCloudDemo() : { ...current.current, active: true }),
    restart: () => sync(async () => demoCloudConfigured ? resetCloudDemo() : initialSnapshot()),
    toggleTask,
    claim: (key: string) => action(() => ({ type: 'claim', key })),
    purchase: (key: string) => action(() => ({ type: 'purchase', key })),
    submit: (kind: FormKind, details: string, id = randomUUID()) =>
      action(() => ({ type: 'request', id, value: kind, details })),
    toggleLike: (key: string) => action((state) => ({ type: 'reaction', key, value: !state.likes.includes(key) })),
    completeTraining: () => action(() => ({ type: 'training' })),
    setLeader: (value: boolean) => action(() => ({ type: 'leader', value })),
    setAppearance: (value: Appearance) => action(() => ({ type: 'appearance', value })),
  };
}

export function DemoProvider({ children }: { children: ReactNode }) {
  const state = useDemoState();
  return <DemoContext.Provider value={state}>{children}</DemoContext.Provider>;
}

export function useDemo() {
  const context = useContext(DemoContext);
  if (!context) throw new Error('The Prized demo provider is missing.');
  return context;
}
