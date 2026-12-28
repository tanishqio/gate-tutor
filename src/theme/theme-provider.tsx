import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, use, useEffect, useState, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';

import { darkColors, lightColors, type SurfaceColors } from './colors';

export type ThemeChoice = 'phone' | 'light' | 'dark';

type Theme = {
  colors: SurfaceColors;
  isDark: boolean;
  choice: ThemeChoice;
  setChoice: (choice: ThemeChoice) => void;
};

const STORAGE_KEY = 'theme-choice';
const ThemeContext = createContext<Theme | null>(null);

function isThemeChoice(value: string | null): value is ThemeChoice {
  return value === 'phone' || value === 'light' || value === 'dark';
}

/** Follows the phone's light or dark mode, unless the student picks one in Settings. */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const phoneScheme = useColorScheme();
  const [choice, setSavedChoice] = useState<ThemeChoice | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => setSavedChoice(isThemeChoice(saved) ? saved : 'phone'))
      .catch(() => setSavedChoice('phone'));
  }, []);

  // Wait for the saved choice, so the app never flashes the wrong colours.
  if (choice === null) return null;

  const setChoice = (next: ThemeChoice) => {
    setSavedChoice(next);
    AsyncStorage.setItem(STORAGE_KEY, next).catch((error) => {
      console.warn('The light/dark choice could not be saved', error);
    });
  };

  const isDark = choice === 'phone' ? phoneScheme === 'dark' : choice === 'dark';

  return (
    <ThemeContext value={{ colors: isDark ? darkColors : lightColors, isDark, choice, setChoice }}>
      {children}
    </ThemeContext>
  );
}

export function useTheme() {
  const theme = use(ThemeContext);
  if (!theme) throw new Error('useTheme must be used inside ThemeProvider');
  return theme;
}
