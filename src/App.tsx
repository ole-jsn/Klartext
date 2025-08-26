import React, { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { HistoryProvider } from './contexts/HistoryContext';
import Header from './components/Header';
import AdminPage from './components/AdminPage';
import Impressum from './components/Impressum';
import Privacy from './components/Privacy';
import Sidebar from './components/Sidebar';
import ModeSelector from './components/ModeSelector';
import LanguageSelector from './components/LanguageSelector';
import TextInput from './components/TextInput';
import TextOutput from './components/TextOutput';
import GenerateButton from './components/GenerateButton';
import { useHistory } from './contexts/HistoryContext';
import { Mode, APIResponse, HistoryItem } from './types';
import { generateWritingAssistance, generateTranslation } from './utils/api';

const MainApp: React.FC = () => {
    const { isAuthenticated, user, logout } = useAuth();
  const { addHistoryItem } = useHistory();
  const [showAdminPage, setShowAdminPage] = useState(false);
  const [mode, setMode] = useState<Mode>('writing');
  const [inputText, setInputText] = useState('');
  const [sourceLanguage, setSourceLanguage] = useState('de');
  const [targetLanguage, setTargetLanguage] = useState('en');
  const [result, setResult] = useState<APIResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleGenerate = async () => {
    if (!inputText.trim()) return;

    setIsLoading(true);
    setResult(null);

    try {
      let apiResult: APIResponse;
      
      if (mode === 'writing') {
        apiResult = await generateWritingAssistance(inputText);
      } else {
        apiResult = await generateTranslation(inputText, sourceLanguage, targetLanguage);
      }

      setResult(apiResult);

      // Save to history if user is authenticated
      if (isAuthenticated && user) {
        const historyItem: HistoryItem = {
          id: Date.now().toString(),
          userId: user.id,
          mode,
          input: inputText,
          outputs: apiResult,
          sourceLanguage: mode === 'translation' ? sourceLanguage : undefined,
          targetLanguage: mode === 'translation' ? targetLanguage : undefined,
          createdAt: new Date().toISOString(),
        };
        addHistoryItem(historyItem);
      }
    } catch (error) {
      console.error('Generation failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleHistoryItemClick = (item: HistoryItem) => {
    setMode(item.mode);
    setInputText(item.input);
    setResult(item.outputs);
    if (item.sourceLanguage) setSourceLanguage(item.sourceLanguage);
    if (item.targetLanguage) setTargetLanguage(item.targetLanguage);
    // Keep sidebar open - don't close automatically
  };

  const handleModeChange = (newMode: Mode) => {
    setMode(newMode);
    setResult(null); // Clear results when switching modes
  };

  const handleLogout = () => {
    logout();
    // Clear all form and content data
    setInputText('');
    setResult(null);
    setSourceLanguage('de');
    setTargetLanguage('en');
    setMode('writing');
    setShowAdminPage(false);
  };

  const handleAdminClick = () => {
    setShowAdminPage(true);
  };

  const handleBackFromAdmin = () => {
    setShowAdminPage(false);
  };

  // Show admin page if requested
  if (showAdminPage) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
        <Header onLogout={handleLogout} onAdminClick={handleAdminClick} />
        <AdminPage onBack={handleBackFromAdmin} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
      <Header
        onLogout={handleLogout}
        onAdminClick={handleAdminClick}
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} // Hinzugefügt
      />
      
      <Sidebar
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
        onHistoryItemClick={handleHistoryItemClick}
      />

      <main className={`pt-8 pb-16 px-4 sm:px-6 transition-all duration-300 ${sidebarOpen ? 'lg:ml-80' : ''}`}>
        <div className="max-w-7xl mx-auto">
          {/* Mode Selector */}
          <div className="flex justify-center mb-8">
            <ModeSelector activeMode={mode} onModeChange={handleModeChange} />
          </div>

          {/* Language Selectors for Translation Mode */}
          {mode === 'translation' && (
            <div className="flex space-x-4 mb-8 max-w-4xl mx-auto">
              <LanguageSelector
                label="Von"
                value={sourceLanguage}
                onChange={setSourceLanguage}
              />
              <LanguageSelector
                label="Nach"
                value={targetLanguage}
                onChange={setTargetLanguage}
              />
            </div>
          )}

          {/* Main Content Area */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-8 max-w-7xl mx-auto mb-8">
            <TextInput
              value={inputText}
              onChange={setInputText}
              placeholder={
                mode === 'writing'
                  ? 'Geben Sie hier Ihren Text ein, den Sie korrigieren oder umformulieren möchten...'
                  : 'Geben Sie hier den Text ein, den Sie übersetzen möchten...'
              }
            />
            
            <TextOutput result={result} mode={mode} />
          </div>

          {/* Generate Button */}
          <div className="flex justify-center">
            <GenerateButton
              onClick={handleGenerate}
              isLoading={isLoading}
              disabled={!inputText.trim() || isLoading}
            />
          </div>
        </div>
      </main>
    </div>
  );
};

function App() {
  const [path, setPath] = React.useState(window.location.pathname);

  React.useEffect(() => {
    const onPop = () => setPath(window.location.pathname);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  return (
    <ThemeProvider>
      <AuthProvider>
        <HistoryProvider>
          {path === '/impressum' ? (
            <Impressum />
          ) : path === '/datenschutz' ? (
            <Privacy />
          ) : (
            <MainApp />
          )}
        </HistoryProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;