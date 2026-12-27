import { useRouter } from 'expo-router';

export type Feature = 'roster' | 'calendar' | 'edit' | 'person' | 'shoutouts' | 'compose' | 'playlist' |
  'receipts' | 'records' | 'settings' | 'about' | 'mission' | 'inbox' | 'schedule-editor' | 'bounty-editor' | 'infraction-editor';
export function useFeature() {
  const router = useRouter();
  return (view: Feature, params: Record<string,string> = {}) =>
    router.push({pathname:'/feature',params:{...params,view}});
}
