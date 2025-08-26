import React from 'react';
import { FileText, Languages } from 'lucide-react';
import { Mode } from '../types';

interface ModeSelectorProps {
  activeMode: Mode;
  onModeChange: (mode: Mode) => void;
}

const ModeSelector: React.FC<ModeSelectorProps> = ({ activeMode, onModeChange }) => {
  return (
    <div className="flex bg-gray-100 dark:bg-gray-800 rounded-lg p-1 mb-8">
      <button
        onClick={() => onModeChange('writing')}
        className={`flex items-center space-x-2 px-4 py-3 rounded-md transition-all duration-200 ${
          activeMode === 'writing'
            ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
            : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
        }`}
      >
        <FileText className="w-5 h-5" />
        <span className="font-medium">Schreibassistent</span>
      </button>
      
      <button
        onClick={() => onModeChange('translation')}
        className={`flex items-center space-x-2 px-4 py-3 rounded-md transition-all duration-200 ${
          activeMode === 'translation'
            ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
            : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
        }`}
      >
        <Languages className="w-5 h-5" />
        <span className="font-medium">Übersetzer</span>
      </button>
    </div>
  );
};

export default ModeSelector;