import React from 'react';
import { ChevronLeft, ChevronRight, Clock, FileText, Languages, Trash2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useHistory } from '../contexts/HistoryContext';
import { HistoryItem } from '../types';
import DeleteConfirmModal from './DeleteConfirmModal';

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
  onHistoryItemClick: (item: HistoryItem) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onToggle, onHistoryItemClick }) => {
  const { isAuthenticated } = useAuth();
  const { history, deleteHistoryItem } = useHistory();
  const [deleteModalOpen, setDeleteModalOpen] = React.useState(false);
  const [itemToDelete, setItemToDelete] = React.useState<HistoryItem | null>(null);

  const handleDeleteClick = (e: React.MouseEvent, item: HistoryItem) => {
    e.stopPropagation(); // Prevent triggering the item click
    setItemToDelete(item);
    setDeleteModalOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (itemToDelete) {
      deleteHistoryItem(itemToDelete.id);
      setDeleteModalOpen(false);
      setItemToDelete(null);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteModalOpen(false);
    setItemToDelete(null);
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 24) {
      return 'Heute';
    } else if (diffInHours < 48) {
      return 'Gestern';
    } else {
      return date.toLocaleDateString('de-DE', { 
        day: '2-digit', 
        month: '2-digit',
        year: '2-digit'
      });
    }
  };

  const getPreviewText = (item: HistoryItem): string => {
    return item.input.length > 50 ? `${item.input.substring(0, 50)}...` : item.input;
  };

  return (
    <>
      {/* Desktop Toggle Button - wird nur auf lg-Bildschirmen und größer angezeigt */}
      {!isOpen && (
        <button
          onClick={onToggle}
          className="hidden lg:flex items-center justify-center fixed left-4 top-1/2 transform -translate-y-1/2 z-40 p-2 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          aria-label="Sidebar öffnen"
        >
          <ChevronRight className="w-5 h-5 text-gray-600 dark:text-gray-300" />
        </button>
      )}

      {/* Sidebar Panel */}
      <div
        className={`fixed left-0 top-0 h-full bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 transform transition-transform duration-300 ease-in-out z-50 lg:top-16 lg:h-[calc(100vh-4rem)] ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        style={{ width: '320px' }}
      >
        <div className="p-6 h-full flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-2">
              <Clock className="w-5 h-5 text-gray-600 dark:text-gray-300" />
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Verlauf
              </h2>
            </div>
            <button
              onClick={onToggle}
              className="hidden lg:block p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
              aria-label="Sidebar schließen"
            >
              <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-300" />
            </button>
          </div>

          {history.length === 0 ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center text-gray-500 dark:text-gray-400">
                <FileText className="w-12 h-12 mx-auto mb-3 opacity-50" />
                {isAuthenticated ? (
                  <p className="text-sm">
                    Noch keine Anfragen vorhanden
                  </p>
                ) : (
                  <p className="text-sm">
                    Melde dich an, um auf deinen Verlauf zugreifen zu können.
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto space-y-3">
              {history.map((item) => (
                <div
                  key={item.id}
                  className="relative group"
                >
                  <button
                    onClick={() => onHistoryItemClick(item)}
                    className="w-full p-3 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-left"
                  >
                    <div className="flex items-center space-x-2 mb-2">
                      {item.mode === 'writing' ? (
                        <FileText className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                      ) : (
                        <Languages className="w-4 h-4 text-green-600 dark:text-green-400" />
                      )}
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {formatDate(item.createdAt)}
                      </span>
                    </div>
                    <p className="text-sm text-gray-900 dark:text-white font-medium mb-1">
                      {item.mode === 'writing' ? 'Schreibassistent' : 'Übersetzer'}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
                      {getPreviewText(item)}
                    </p>
                  </button>
                  
                  {/* Delete button */}
                  <button
                    onClick={(e) => handleDeleteClick(e, item)}
                    className="absolute top-2 right-2 p-1 opacity-0 group-hover:opacity-100 transition-opacity bg-red-100 dark:bg-red-900/20 hover:bg-red-200 dark:hover:bg-red-900/30 rounded text-red-600 dark:text-red-400"
                    aria-label="Verlauf löschen"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <DeleteConfirmModal
          isOpen={deleteModalOpen}
          onConfirm={handleDeleteConfirm}
          onCancel={handleDeleteCancel}
        />
      </div>

      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={onToggle}
        />
      )}
    </>
  );
};

export default Sidebar;