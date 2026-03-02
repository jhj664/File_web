import React, { createContext, useContext, useCallback, useEffect, useState } from 'react';
import { FileItem, Category, ViewMode, ThemeMode, FileContextType, DEFAULT_CATEGORIES, AppSettings, DEFAULT_SETTINGS } from '../types';
import { initializeDatabase, getSettings, saveSettings, getAllFiles, getAllCategories, addFile as dbAddFile, addFiles as dbAddFiles, updateFile as dbUpdateFile, deleteFile as dbDeleteFile, addCategory as dbAddCategory, updateCategory as dbUpdateCategory, deleteCategory as dbDeleteCategory } from '../services';

const FileContext = createContext<FileContextType | undefined>(undefined);

const generateId = () => Math.random().toString(36).substring(2, 15);

export function FileProvider({ children }: { children: React.ReactNode }) {
  const [files, setFiles] = useState<FileItem[]>([]);
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [selectedCategory, setSelectedCategory] = useState<string | null>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [theme, setTheme] = useState<ThemeMode>('light');
  const [settings, setSettingsState] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [isAiSearchMode, setIsAiSearchMode] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [initError, setInitError] = useState<string | null>(null);

  useEffect(() => {
    const init = async () => {
      try {
        console.log('Initializing database...');
        await initializeDatabase();
        console.log('Database initialized');
        
        console.log('Loading files...');
        const loadedFiles = await getAllFiles();
        console.log(`Loaded ${loadedFiles.length} files`);
        
        console.log('Loading categories...');
        const loadedCategories = await getAllCategories();
        console.log(`Loaded ${loadedCategories.length} categories`);
        
        console.log('Loading settings...');
        const loadedSettings = await getSettings();
        console.log('Settings loaded');
        
        setFiles(loadedFiles.map(f => ({ ...f, status: f.status || 'idle' })));
        if (loadedCategories.length > 0) {
          setCategories(loadedCategories);
        }
        setSettingsState(loadedSettings);
        setIsInitialized(true);
        console.log('App initialized successfully');
      } catch (error) {
        console.error('Initialization error:', error);
        setInitError(error instanceof Error ? error.message : '初始化失败');
        setIsInitialized(true);
      }
    };
    
    init();
  }, []);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const addFile = useCallback((file: FileItem) => {
    setFiles((prev) => [...prev, file]);
    dbAddFile(file).catch(console.error);
  }, []);

  const addFiles = useCallback((newFiles: FileItem[]) => {
    setFiles((prev) => [...prev, ...newFiles]);
    dbAddFiles(newFiles).catch(console.error);
  }, []);

  const updateFile = useCallback((id: string, updates: Partial<FileItem>) => {
    setFiles((prev) =>
      prev.map((file) => (file.id === id ? { ...file, ...updates } : file))
    );
    dbUpdateFile(id, updates).catch(console.error);
  }, []);

  const deleteFile = useCallback((id: string) => {
    setFiles((prev) => prev.filter((file) => file.id !== id));
    dbDeleteFile(id).catch(console.error);
  }, []);

  const moveFile = useCallback((fileId: string, categoryId: string) => {
    updateFile(fileId, { category: categoryId });
  }, [updateFile]);

  const addCategory = useCallback((category: Category) => {
    setCategories((prev) => [...prev, category]);
    dbAddCategory(category).catch(console.error);
  }, []);

  const updateCategory = useCallback((id: string, updates: Partial<Category>) => {
    setCategories((prev) =>
      prev.map((cat) => (cat.id === id ? { ...cat, ...updates } : cat))
    );
    dbUpdateCategory(id, updates).catch(console.error);
  }, []);

  const deleteCategory = useCallback((id: string) => {
    if (id === 'all') return;
    setCategories((prev) => prev.filter((cat) => cat.id !== id));
    dbDeleteCategory(id).catch(console.error);
    setFiles((prev) =>
      prev.map((file) =>
        file.category === id ? { ...file, category: 'others' } : file
      )
    );
    if (selectedCategory === id) {
      setSelectedCategory('all');
    }
  }, [selectedCategory]);

  const updateSettings = useCallback((newSettings: Partial<AppSettings>) => {
    setSettingsState((prev) => {
      const updated = { ...prev, ...newSettings };
      saveSettings(updated).catch(console.error);
      return updated;
    });
  }, []);

  const value: FileContextType = {
    files,
    categories,
    selectedCategory,
    searchQuery,
    viewMode,
    theme,
    settings,
    isAiSearchMode,
    addFile,
    addFiles,
    updateFile,
    deleteFile,
    moveFile,
    addCategory,
    updateCategory,
    deleteCategory,
    setSelectedCategory,
    setSearchQuery,
    setViewMode,
    toggleTheme,
    updateSettings,
    setIsAiSearchMode,
  };

  if (!isInitialized) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500 mb-4" />
        <p className="text-gray-500 dark:text-gray-400">正在初始化...</p>
      </div>
    );
  }

  if (initError) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-900 p-4">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 max-w-md text-center">
          <p className="text-red-500 mb-4">初始化失败: {initError}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600"
          >
            重试
          </button>
        </div>
      </div>
    );
  }

  return <FileContext.Provider value={value}>{children}</FileContext.Provider>;
}

export function useFileContext() {
  const context = useContext(FileContext);
  if (context === undefined) {
    throw new Error('useFileContext must be used within a FileProvider');
  }
  return context;
}

export { generateId };
