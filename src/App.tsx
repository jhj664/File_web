import React, { useState, useMemo, useCallback, useRef } from 'react';
import { FileProvider, useFileContext, generateId } from './context';
import { Header, Sidebar } from './components/layout';
import { FileList, DropZone, EmptyState, FilePreview } from './components/files';
import { SettingsModal } from './components/settings';
import { FileItem, ACCEPTED_FILE_TYPES } from './types';
import { extractTextFromFile, generateSummary, generateEmbedding, addFile, isTextExtractable } from './services';

const pendingFilesMap = new Map<string, File>();

function MainContent() {
  const {
    files,
    selectedCategory,
    searchQuery,
    viewMode,
    addFiles,
    categories,
    settings,
    updateFile,
  } = useFileContext();
  const [isDropZoneOpen, setIsDropZoneOpen] = useState(false);
  const [isDraggingGlobal, setIsDraggingGlobal] = useState(false);
  const [previewFile, setPreviewFile] = useState<FileItem | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const isProcessingRef = useRef(false);

  const filteredFiles = useMemo(() => {
    let result = files;

    if (selectedCategory && selectedCategory !== 'all') {
      result = result.filter((file) => file.category === selectedCategory);
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter((file) =>
        file.name.toLowerCase().includes(query) ||
        (file.aiSummary && file.aiSummary.toLowerCase().includes(query)) ||
        (file.contentText && file.contentText.toLowerCase().includes(query))
      );
    }

    return result;
  }, [files, selectedCategory, searchQuery]);

  const getCategoryForFile = useCallback((file: File): string => {
    if (selectedCategory && selectedCategory !== 'all') {
      return selectedCategory;
    }
    if (file.type.startsWith('image/')) {
      const imageCategory = categories.find((c) => c.id === 'images');
      return imageCategory?.id || 'others';
    }
    if (
      file.type.includes('pdf') ||
      file.type.includes('word') ||
      file.type.includes('document') ||
      file.type.includes('excel') ||
      file.type.includes('spreadsheet') ||
      file.type.includes('powerpoint') ||
      file.type.includes('presentation') ||
      file.type.includes('text/plain')
    ) {
      const docCategory = categories.find((c) => c.id === 'documents');
      return docCategory?.id || 'others';
    }
    return 'others';
  }, [selectedCategory, categories]);

  const processFileWithAI = useCallback(async (fileItem: FileItem, originalFile: File) => {
    if (!settings.apiKey) {
      updateFile(fileItem.id, { status: 'idle' });
      return;
    }

    try {
      if (isTextExtractable(originalFile.type, originalFile.name)) {
        updateFile(fileItem.id, { status: 'parsing' });
        console.log(`Extracting text from: ${originalFile.name}`);
        const text = await extractTextFromFile(originalFile);
        console.log(`Extracted text length: ${text.length}`);
        updateFile(fileItem.id, { contentText: text });

        if (text && !text.startsWith('[') && text.length > 50) {
          updateFile(fileItem.id, { status: 'embedding' });
          try {
            console.log('Generating embedding...');
            const embedding = await generateEmbedding(settings, text);
            updateFile(fileItem.id, { embedding });
            console.log('Embedding generated');
          } catch (e) {
            console.warn('Embedding failed:', e);
          }

          updateFile(fileItem.id, { status: 'summarizing' });
          try {
            console.log('Generating summary...');
            const summary = await generateSummary(settings, text, originalFile.name);
            console.log(`Summary: ${summary.substring(0, 100)}...`);
            updateFile(fileItem.id, { aiSummary: summary });
          } catch (e) {
            console.warn('Summary failed:', e);
            updateFile(fileItem.id, { 
              status: 'error', 
              errorMessage: e instanceof Error ? e.message : 'AI 处理失败' 
            });
            return;
          }
        } else {
          console.log('Text too short or extraction failed, skipping AI processing');
        }
      }

      updateFile(fileItem.id, { status: 'ready' });
      pendingFilesMap.delete(fileItem.id);
    } catch (error) {
      console.error('AI processing error:', error);
      updateFile(fileItem.id, { 
        status: 'error', 
        errorMessage: error instanceof Error ? error.message : '处理失败' 
      });
    }
  }, [settings, updateFile]);

  const handleFilesSelected = useCallback(async (selectedFiles: File[]) => {
    const validFiles = selectedFiles.filter((file) =>
      ACCEPTED_FILE_TYPES.includes(file.type) ||
      file.name.endsWith('.docx') ||
      file.name.endsWith('.pptx') ||
      file.name.endsWith('.xlsx')
    );

    if (validFiles.length === 0) return;

    const fileItems: FileItem[] = [];

    for (const file of validFiles) {
      const id = generateId();

      try {
        const url = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = (e) => resolve(e.target?.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });

        let thumbnail: string | undefined;
        if (file.type.startsWith('image/')) {
          thumbnail = url;
        }

        const fileItem: FileItem = {
          id,
          name: file.name,
          size: file.size,
          type: file.type,
          category: getCategoryForFile(file),
          uploadTime: new Date().toISOString(),
          url,
          thumbnail,
          status: settings.apiKey ? 'parsing' : 'idle',
        };

        fileItems.push(fileItem);
        pendingFilesMap.set(id, file);

        await addFile(fileItem);
        console.log(`File saved to IndexedDB: ${file.name}`);
      } catch (error) {
        console.error(`Failed to process file ${file.name}:`, error);
      }
    }

    addFiles(fileItems);

    if (settings.apiKey) {
      for (const fileItem of fileItems) {
        const originalFile = pendingFilesMap.get(fileItem.id);
        if (originalFile) {
          processFileWithAI(fileItem, originalFile);
        }
      }
    }
  }, [addFiles, getCategoryForFile, settings.apiKey, processFileWithAI]);

  const handleGlobalDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingGlobal(true);
  }, []);

  const handleGlobalDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingGlobal(false);
  }, []);

  const handleGlobalDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingGlobal(false);

    const filesList = Array.from(e.dataTransfer.files);
    handleFilesSelected(filesList);
  }, [handleFilesSelected]);

  const handlePreview = useCallback((file: FileItem) => {
    setPreviewFile(file);
  }, []);

  return (
    <div
      className="h-screen flex flex-col bg-gray-50 dark:bg-gray-900"
      onDragOver={handleGlobalDragOver}
      onDragLeave={handleGlobalDragLeave}
      onDrop={handleGlobalDrop}
    >
      <div
        className={`fixed inset-0 pointer-events-none z-30 transition-all duration-200
                   ${isDraggingGlobal
            ? 'border-4 border-primary-500 border-dashed bg-primary-500/5'
            : ''
          }`}
      >
        {isDraggingGlobal && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl px-8 py-6">
              <p className="text-xl font-semibold text-primary-500">
                松开以上传文件
              </p>
            </div>
          </div>
        )}
      </div>

      <Header 
        onUploadClick={() => setIsDropZoneOpen(true)} 
        onSettingsClick={() => setIsSettingsOpen(true)}
      />

      <div className="flex-1 flex overflow-hidden">
        <Sidebar />

        <main className="flex-1 overflow-y-auto p-6 scrollbar-thin">
          {filteredFiles.length === 0 ? (
            <EmptyState onUploadClick={() => setIsDropZoneOpen(true)} />
          ) : (
            <FileList files={filteredFiles} viewMode={viewMode} onPreview={handlePreview} />
          )}
        </main>
      </div>

      <DropZone 
        isOpen={isDropZoneOpen} 
        onClose={() => setIsDropZoneOpen(false)}
        onFilesSelected={handleFilesSelected}
      />

      {previewFile && (
        <FilePreview
          file={previewFile}
          isOpen={!!previewFile}
          onClose={() => setPreviewFile(null)}
        />
      )}

      <SettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)} 
      />
    </div>
  );
}

function App() {
  return (
    <FileProvider>
      <MainContent />
    </FileProvider>
  );
}

export default App;
