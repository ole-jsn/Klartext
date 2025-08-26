import React, { useState } from 'react';
import { Copy, ChevronLeft, ChevronRight, Check } from 'lucide-react';
import { APIResponse, Mode } from '../types';

interface TextOutputProps {
  result: APIResponse | null;
  mode: Mode;
}

const TextOutput: React.FC<TextOutputProps> = ({ result, mode }) => {
  const [activeTab, setActiveTab] = useState<'main' | 'formulations'>('main');
  const [currentFormulationIndex, setCurrentFormulationIndex] = useState(0);
  const [copiedStates, setCopiedStates] = useState<Record<string, boolean>>({});

  const hasResult = result !== null;
  const mainTabLabel = mode === 'writing' ? 'Rechtschreibung' : 'Übersetzung';
  const mainContent = hasResult ? (mode === 'writing' ? result.spelling : result.translation) : '';
  const formulations = hasResult ? result.formulations : [];
  const currentFormulation = formulations[currentFormulationIndex] || '';
  
  // Calculate character count for active content
  const activeContent = activeTab === 'main' ? mainContent : currentFormulation;
  const characterCount = activeContent?.length || 0;

  const handleCopy = async (text: string, key: string) => {
    if (!hasResult || !text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedStates(prev => ({ ...prev, [key]: true }));
      setTimeout(() => {
        setCopiedStates(prev => ({ ...prev, [key]: false }));
      }, 2000);
    } catch (error) {
      console.error('Failed to copy text:', error);
    }
  };

  const nextFormulation = () => {
    if (hasResult && formulations.length > 0) {
      setCurrentFormulationIndex((prev) => 
        prev >= formulations.length - 1 ? 0 : prev + 1
      );
    }
  };

  const prevFormulation = () => {
    if (hasResult && formulations.length > 0) {
      setCurrentFormulationIndex((prev) => 
        prev <= 0 ? formulations.length - 1 : prev - 1
      );
    }
  };


  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Ausgabe
        </h3>
      </div>

      {/* Tabs */}
      <div className={`flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1 mb-6 ${!hasResult ? 'opacity-50 pointer-events-none' : ''}`}>
        <button
          onClick={() => setActiveTab('main')}
          disabled={!hasResult}
          className={`flex-1 px-4 py-2 text-sm font-medium rounded-md transition-colors ${
            activeTab === 'main'
              ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm'
              : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          {mainTabLabel}
        </button>
        <button
          onClick={() => setActiveTab('formulations')}
          disabled={!hasResult}
          className={`flex-1 px-4 py-2 text-sm font-medium rounded-md transition-colors ${
            activeTab === 'formulations'
              ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm'
              : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
          }`}
        >
          Formulierung
        </button>
      </div>

      {/* Content */}
      <div className="relative mb-3">
        {activeTab === 'main' ? (
          <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 h-64 overflow-y-auto">
            <div className="flex items-start justify-between">
              <p className={`leading-relaxed flex-1 whitespace-pre-wrap ${
                hasResult 
                  ? 'text-gray-900 dark:text-white' 
                  : 'text-gray-400 dark:text-gray-500'
              }`}>
                {hasResult ? mainContent : 'Hier erscheint die Ausgabe nach der Generierung...'}
              </p>
              {hasResult && (
                <button
                  onClick={() => handleCopy(mainContent || '', 'main')}
                  className="ml-3 p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors flex-shrink-0"
                  aria-label="Text kopieren"
                >
                  {copiedStates['main'] ? (
                    <Check className="w-5 h-5 text-green-500" />
                  ) : (
                    <Copy className="w-5 h-5" />
                  )}
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 h-64 overflow-y-auto">
            <div className={`flex items-center justify-between mb-4 ${!hasResult ? 'opacity-50' : ''}`}>
              <button
                onClick={prevFormulation}
                disabled={!hasResult || formulations.length <= 1}
                className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                aria-label="Vorherige Formulierung"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              
              <span className="text-sm text-gray-500 dark:text-gray-400">
                {hasResult ? `${currentFormulationIndex + 1} / ${formulations.length}` : '0 / 0'}
              </span>
              
              <button
                onClick={nextFormulation}
                disabled={!hasResult || formulations.length <= 1}
                className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                aria-label="Nächste Formulierung"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
            
            <div className="flex items-start justify-between">
              <p className={`leading-relaxed flex-1 whitespace-pre-wrap ${
                hasResult 
                  ? 'text-gray-900 dark:text-white' 
                  : 'text-gray-400 dark:text-gray-500'
              }`}>
                {hasResult ? currentFormulation : 'Hier erscheinen die Formulierungsvarianten...'}
              </p>
              {hasResult && (
                <button
                  onClick={() => handleCopy(currentFormulation, 'formulation')}
                  className="ml-3 p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors flex-shrink-0"
                  aria-label="Text kopieren"
                >
                  {copiedStates['formulation'] ? (
                    <Check className="w-5 h-5 text-green-500" />
                  ) : (
                    <Copy className="w-5 h-5" />
                  )}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
      
      {/* Character Count */}
      <div className="text-sm text-gray-500 dark:text-gray-400 text-right">
        {characterCount} Zeichen
      </div>
    </div>
  );
};

export default TextOutput;