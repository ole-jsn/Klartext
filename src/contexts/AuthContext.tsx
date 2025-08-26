import React, { createContext, useContext, useState, ReactNode } from 'react';
import bcrypt from 'bcryptjs';
import { User, AuthState } from '../types';
import { usersTable, conversationsTable } from '../utils/airtable';

interface AuthContextType extends AuthState {
  login: (username: string, password: string) => Promise<boolean>;
  register: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  error: string;
  clearError: () => void;
  getAllUsers: () => Promise<User[]>;
  deleteUser: (userId: string) => Promise<boolean>;
  saveConversation: (username: string, content: string) => Promise<string | undefined>;
  deleteConversation: (conversationId: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    isLoading: false, // Set to false initially
    error: '',
  });

  const [error, setError] = useState('');

  const clearError = () => setError('');

  // --- Login attempts tracking (stored in localStorage) ---
  const LOGIN_ATTEMPTS_KEY = 'ai-text-login-attempts';
  type AttemptInfo = { count: number; blockedUntil?: number };

  const readAttempts = (): Record<string, AttemptInfo> => {
    try {
      const raw = localStorage.getItem(LOGIN_ATTEMPTS_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  };

  const writeAttempts = (data: Record<string, AttemptInfo>) => {
    try {
      localStorage.setItem(LOGIN_ATTEMPTS_KEY, JSON.stringify(data));
    } catch (e) {
      // ignore
    }
  };

  const isUserBlocked = (username: string): { blocked: boolean; remainingMs: number } => {
    if (!username) return { blocked: false, remainingMs: 0 };
    const data = readAttempts();
    const info = data[username];
    if (info && info.blockedUntil && info.blockedUntil > Date.now()) {
      return { blocked: true, remainingMs: info.blockedUntil - Date.now() };
    }
    return { blocked: false, remainingMs: 0 };
  };

  const recordFailedAttempt = (username: string) => {
    if (!username) return;
    const data = readAttempts();
    const info = data[username] || { count: 0 };
    info.count = (info.count || 0) + 1;
    // If 5 or more failed attempts, block for 15 minutes
    if (info.count >= 5) {
      info.blockedUntil = Date.now() + 15 * 60 * 1000; // 15 minutes
    }
    data[username] = info;
    writeAttempts(data);
  };

  const resetAttempts = (username: string) => {
    if (!username) return;
    const data = readAttempts();
    if (data[username]) {
      delete data[username];
      writeAttempts(data);
    }
  };

  const login = async (username: string, password: string): Promise<boolean> => {
    try {
      setError('');
      setAuthState(prev => ({ ...prev, isLoading: true }));

      // Check rate-limit / block
      const block = isUserBlocked(username);
      if (block.blocked) {
        setError('Zu viele fehlgeschlagene Anmeldeversuche. Bitte versuche es später erneut.');
        setAuthState(prev => ({ ...prev, isLoading: false }));
        return false;
      }

      const userRecords = await usersTable
        .select({ filterByFormula: `{Username} = '${username}'` })
        .firstPage();

      if (userRecords.length === 0) {
  setError('Benutzername oder Passwort ist falsch.');
  recordFailedAttempt(username);
        setAuthState(prev => ({ ...prev, isLoading: false }));
        return false;
      }

      const record = userRecords[0];
      const isPasswordValid = await bcrypt.compare(password, record.fields.Password as string);

      if (!isPasswordValid) {
  setError('Benutzername oder Passwort ist falsch.');
  recordFailedAttempt(username);
  setAuthState(prev => ({ ...prev, isLoading: false }));
  return false;
      }

      const loggedInUser: User = {
        id: record.id,
        username: record.fields.Username as string,
        isAdmin: record.fields.IsAdmin as boolean,
      };

      setAuthState({
        user: loggedInUser,
        isAuthenticated: true,
        isLoading: false,
        error: '',
      });

  // successful login -> reset attempts
  resetAttempts(username);

      return true;
    } catch (err) {
      setError('Ein Fehler ist aufgetreten. Bitte versuchen Sie es erneut.');
      setAuthState(prev => ({ ...prev, isLoading: false }));
      return false;
    }
  };

  const register = async (username: string, password: string): Promise<boolean> => {
    try {
      setError('');
      setAuthState(prev => ({ ...prev, isLoading: true }));

      const existingUser = await usersTable
        .select({ filterByFormula: `{Username} = '${username}'` })
        .firstPage();

      if (existingUser.length > 0) {
        setError('Benutzername ist bereits vergeben.');
        setAuthState(prev => ({ ...prev, isLoading: false }));
        return false;
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      const createdRecords = await usersTable.create([
        {
          fields: {
            Username: username,
            Password: hashedPassword,
            IsAdmin: false,
          },
        },
      ]);

      if (createdRecords.length === 0) {
        setError('Fehler bei der Registrierung.');
        setAuthState(prev => ({ ...prev, isLoading: false }));
        return false;
      }

      const newUserRecord = createdRecords[0];
      const newUser: User = {
        id: newUserRecord.id,
        username: newUserRecord.fields.Username as string,
        isAdmin: newUserRecord.fields.IsAdmin as boolean,
      };

      setAuthState({
        user: newUser,
        isAuthenticated: true,
        isLoading: false,
        error: '',
      });

      return true;
    } catch (err) {
      setError('Ein Fehler ist aufgetreten. Bitte versuchen Sie es erneut.');
      setAuthState(prev => ({ ...prev, isLoading: false }));
      return false;
    }
  };

  const logout = () => {
    setAuthState({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: '',
    });
  };

  const getAllUsers = async (): Promise<User[]> => {
    try {
      const records = await usersTable.select().all();
      return records.map(record => ({
        id: record.id,
        username: record.fields.Username as string,
        isAdmin: record.fields.IsAdmin as boolean,
      }));
    } catch (error) {
      console.error('Fehler beim Abrufen der Benutzer:', error);
      return [];
    }
  };

  const deleteUser = async (userId: string): Promise<boolean> => {
    try {
      // Only admins can delete arbitrary users
      const currentUser = authState.user;
      if (!currentUser) return false;
      if (!currentUser.isAdmin && currentUser.id !== userId) {
        console.warn('Nicht berechtigt, andere Benutzer zu löschen.');
        return false;
      }

      // Fetch user to get the Username for deleting related Conversations
      const userRecord = await usersTable.find(userId);
      const username = userRecord?.fields?.Username as string | undefined;

      if (username) {
        // Find all conversation records for this username
        const convRecords = await conversationsTable
          .select({ filterByFormula: `{Username} = '${username}'` })
          .all();

        const convIds = convRecords.map(r => r.id);
        if (convIds.length > 0) {
          await conversationsTable.destroy(convIds);
        }
      }

      // Finally delete the user
      await usersTable.destroy([userId]);

      // Clear any stored login attempts for that username
      if (userRecord?.fields?.Username) {
        resetAttempts(userRecord.fields.Username as string);
      }

      return true;
    } catch (error) {
      console.error('Fehler beim Löschen des Benutzers:', error);
      return false;
    }
  };

  const saveConversation = async (username: string, content: string): Promise<string | undefined> => {
    if (!username) {
      console.error('Username ist nicht vorhanden. Konversation kann nicht gespeichert werden.');
      return undefined;
    }
    try {
      const created = await conversationsTable.create([
        {
          fields: {
            Username: username,
            Content: content,
          },
        },
      ]);
      if (created && created.length > 0) {
        return created[0].id;
      }
      return undefined;
    } catch (error) {
      console.error('Fehler beim Speichern der Konversation:', error);
      return undefined;
    }
  };

  const deleteConversation = async (conversationId: string): Promise<void> => {
    try {
      await conversationsTable.destroy([conversationId]);
    } catch (error) {
      console.error('Fehler beim Löschen der Konversation:', error);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        ...authState,
        login,
        register,
        logout,
        error,
        clearError,
        getAllUsers,
        deleteUser,
        saveConversation,
        deleteConversation,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};