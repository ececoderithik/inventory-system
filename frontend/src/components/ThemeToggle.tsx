import { toggleTheme } from '../features/theme/themeSlice';
import { useAppDispatch, useAppSelector } from '../hooks/redux';

export function ThemeToggle() {
  const dispatch = useAppDispatch();
  const mode = useAppSelector((state) => state.theme.mode);

  return (
    <button
      className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded-lg"
      onClick={() => dispatch(toggleTheme())}
    >
      {mode === 'light' ? 'Dark' : 'Light'} Mode
    </button>
  );
}
