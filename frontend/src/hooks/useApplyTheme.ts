import { useEffect } from 'react';
import { useAppSelector } from './redux';

export function useApplyTheme(): void {
  const mode = useAppSelector((state) => state.theme.mode);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', mode === 'dark');
  }, [mode]);
}
