export interface User {
  id: string;
  username: string;
  isAdmin: boolean;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string;
}

export interface HistoryItem {
  id: string;
  userId: string;
  mode: 'writing' | 'translation';
  input: string;
  outputs: {
    spelling?: string;
    formulations: string[];
    translation?: string;
  };
  // Optional: Airtable Conversations record id for server-side deletes
  conversationId?: string;
  sourceLanguage?: string;
  targetLanguage?: string;
  createdAt: string;
}

export interface APIResponse {
  spelling?: string;
  formulations: string[];
  translation?: string;
}

export type Theme = 'light' | 'dark';

export type Mode = 'writing' | 'translation';

export interface Language {
  code: string;
  name: string;
  flag: string;
}