import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { HistoryItem } from '../types';
import { getHistory, saveHistoryItem as saveToStorage, deleteHistoryItem as deleteFromStorage } from '../utils/storage';
import { useAuth } from './AuthContext';

interface HistoryContextType {
  history: HistoryItem[];
  addHistoryItem: (item: HistoryItem) => void;
  deleteHistoryItem: (itemId: string) => void;
  refreshHistory: () => void;
}

const HistoryContext = createContext<HistoryContextType | undefined>(undefined);

export const useHistory = () => {
  const context = useContext(HistoryContext);
  if (context === undefined) {
    throw new Error('useHistory must be used within a HistoryProvider');
  }
  return context;
};

interface HistoryProviderProps {
  children: ReactNode;
}

export const HistoryProvider: React.FC<HistoryProviderProps> = ({ children }) => {
  const { isAuthenticated, user } = useAuth();
  const [history, setHistory] = useState<HistoryItem[]>([]);

  // Load history when user changes or component mounts
  const refreshHistory = () => {
    if (isAuthenticated && user) {
      const allHistory = getHistory();
      const userHistory = allHistory.filter(item => item.userId === user.id);
      setHistory(userHistory);
    } else {
      setHistory([]);
    }
  };

  useEffect(() => {
    refreshHistory();
  }, [isAuthenticated, user]);

  const { saveConversation, deleteConversation } = useAuth();

  const addHistoryItem = async (item: HistoryItem) => {
    // Save to storage immediately
    saveToStorage(item);

    // Also persist to Airtable Conversations if user is authenticated
    if (isAuthenticated && user) {
      // Use username for Conversations.Username per new schema
      const convId = await saveConversation(user.username, JSON.stringify(item.outputs));
      if (convId) {
        // Update stored history item with conversationId
        const allHistory = getHistory();
        const idx = allHistory.findIndex(h => h.id === item.id);
        if (idx !== -1) {
          allHistory[idx].conversationId = convId;
          localStorage.setItem('ai-text-app-history', JSON.stringify(allHistory));
        }
        // Also update local state
        if (isAuthenticated && user && item.userId === user.id) {
          setHistory(prev => [{ ...item, conversationId: convId }, ...prev]);
          return;
        }
      }
    }

    // Update local state immediately if it's for the current user
    if (isAuthenticated && user && item.userId === user.id) {
      setHistory(prev => [item, ...prev]);
    }
  };

  const deleteHistoryItem = async (itemId: string) => {
    // Find item to see if it has an Airtable conversationId
    const allHistory = getHistory();
    const item = allHistory.find(h => h.id === itemId);

    if (item && item.conversationId) {
      try {
        await deleteConversation(item.conversationId);
      } catch (err) {
        console.error('Fehler beim Löschen der Konversation in Airtable:', err);
      }
    }

    // Delete from storage
    deleteFromStorage(itemId);

    // Update local state immediately
    setHistory(prev => prev.filter(i => i.id !== itemId));
  };

  return (
    <HistoryContext.Provider
      value={{
        history,
        addHistoryItem,
        deleteHistoryItem,
        refreshHistory,
      }}
    >
      {children}
    </HistoryContext.Provider>
  );
};