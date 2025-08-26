import { HistoryItem } from '../types';

const HISTORY_STORAGE_KEY = 'ai-text-app-history';

export const saveHistoryItem = (item: HistoryItem): void => {
  const existingHistory = getHistory();
  const newHistory = [item, ...existingHistory].slice(0, 50); // Keep only latest 50 items
  localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(newHistory));
};

export const getHistory = (): HistoryItem[] => {
  try {
    const stored = localStorage.getItem(HISTORY_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    return [];
  }
};

export const getUserHistory = (userId: string): HistoryItem[] => {
  return getHistory().filter(item => item.userId === userId);
};

export const clearHistory = (): void => {
  localStorage.removeItem(HISTORY_STORAGE_KEY);
};

export const deleteHistoryItem = (itemId: string): void => {
  const history = getHistory();
  const updatedHistory = history.filter(item => item.id !== itemId);
  localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updatedHistory));
};