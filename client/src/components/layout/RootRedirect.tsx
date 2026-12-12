import { Navigate } from 'react-router-dom';
import { isSupportedLang } from '@/lib/i18n';
import { usePrefsStore } from '@/store/prefs';

export function RootRedirect() {
  const savedLang = usePrefsStore.getState().language;
  const targetLang = isSupportedLang(savedLang) ? savedLang : 'en';
  return <Navigate to={`/${targetLang}`} replace />;
}
