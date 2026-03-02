import React, { useState, useRef } from 'react';
import {
  Search,
  Grid,
  List,
  Upload,
  Sun,
  Moon,
  Folder,
  Settings,
  Sparkles,
  Loader2,
} from 'lucide-react';
import { useFileContext } from '../../context';
import { Button } from '../ui';

interface HeaderProps {
  onUploadClick: () => void;
  onSettingsClick: () => void;
}

export function Header({ onUploadClick, onSettingsClick }: HeaderProps) {
  const {
    categories,
    selectedCategory,
    searchQuery,
    setSearchQuery,
    viewMode,
    setViewMode,
    theme,
    toggleTheme,
    settings,
    isAiSearchMode,
    setIsAiSearchMode,
  } = useFileContext();

  const [isAiSearching, setIsAiSearching] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const currentCategory = categories.find((c) => c.id === selectedCategory);

  const handleAiSearch = async () => {
    if (!settings.apiKey) {
      alert('请先在设置中配置 API Key');
      return;
    }
    
    if (!searchQuery.trim()) {
      setIsAiSearchMode(false);
      return;
    }

    setIsAiSearching(true);
    setIsAiSearchMode(true);
    
    setTimeout(() => {
      setIsAiSearching(false);
    }, 1000);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && isAiSearchMode) {
      handleAiSearch();
    }
  };

  return (
    <header
      className="h-16 bg-white dark:bg-gray-800 border-b border-gray-200 
                 dark:border-gray-700 px-6 flex items-center justify-between 
                 sticky top-0 z-20"
    >
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <Folder className="w-6 h-6 text-primary-500" />
          <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">
            文件管理器
          </h1>
        </div>
        <div className="h-6 w-px bg-gray-200 dark:bg-gray-700" />
        <span className="text-sm text-gray-600 dark:text-gray-400">
          {currentCategory?.name || '所有文件'}
        </span>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative">
          {isAiSearchMode ? (
            <Sparkles className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary-500" />
          ) : (
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          )}
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={isAiSearchMode ? "询问 AI 查找文件..." : "搜索文件..."}
            className={`w-64 pl-10 pr-20 py-2 rounded-lg border text-sm
                       focus:outline-none focus:ring-2 focus:border-transparent transition-all duration-200
                       ${isAiSearchMode
                ? 'border-primary-300 dark:border-primary-600 bg-primary-50 dark:bg-primary-900/20 text-gray-900 dark:text-gray-100 focus:ring-primary-500'
                : 'border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:ring-primary-500'
              }`}
          />
          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
            <button
              onClick={() => setIsAiSearchMode(!isAiSearchMode)}
              className={`p-1 rounded transition-colors ${isAiSearchMode ? 'text-primary-500' : 'text-gray-400 hover:text-gray-600'}`}
              title={isAiSearchMode ? '切换到普通搜索' : '切换到 AI 搜索'}
            >
              <Sparkles className="w-4 h-4" />
            </button>
            {isAiSearchMode && (
              <button
                onClick={handleAiSearch}
                disabled={isAiSearching || !settings.apiKey}
                className="p-1 rounded text-primary-500 hover:text-primary-600 disabled:opacity-50"
              >
                {isAiSearching ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Search className="w-4 h-4" />
                )}
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
          <button
            onClick={() => setViewMode('grid')}
            className={`p-1.5 rounded-md transition-all duration-200 
                       ${viewMode === 'grid'
                ? 'bg-white dark:bg-gray-600 shadow-sm'
                : 'hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
          >
            <Grid
              className={`w-4 h-4 ${viewMode === 'grid'
                  ? 'text-primary-500'
                  : 'text-gray-500 dark:text-gray-400'
                }`}
            />
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`p-1.5 rounded-md transition-all duration-200 
                       ${viewMode === 'list'
                ? 'bg-white dark:bg-gray-600 shadow-sm'
                : 'hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
          >
            <List
              className={`w-4 h-4 ${viewMode === 'list'
                  ? 'text-primary-500'
                  : 'text-gray-500 dark:text-gray-400'
                }`}
            />
          </button>
        </div>

        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 
                     transition-colors duration-200"
        >
          {theme === 'light' ? (
            <Moon className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          ) : (
            <Sun className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          )}
        </button>

        <button
          onClick={onSettingsClick}
          className={`p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 
                     transition-colors duration-200 ${!settings.apiKey ? 'text-amber-500' : ''}`}
          title="AI 设置"
        >
          <Settings className="w-5 h-5" />
        </button>

        <Button onClick={onUploadClick}>
          <Upload className="w-4 h-4 mr-2" />
          上传文件
        </Button>
      </div>
    </header>
  );
}
