import React, { useState, useRef } from 'react';
import { Upload, File, X, CheckCircle } from 'lucide-react';
import { ACCEPTED_FILE_TYPES } from '../../types';

interface DropZoneProps {
  isOpen: boolean;
  onClose: () => void;
  onFilesSelected: (files: File[]) => void;
}

export function DropZone({ isOpen, onClose, onFilesSelected }: DropZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadingFiles, setUploadingFiles] = useState<File[]>([]);
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files);
    handleFiles(files);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    handleFiles(files);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleFiles = (files: File[]) => {
    const validFiles = files.filter((file) =>
      ACCEPTED_FILE_TYPES.includes(file.type) ||
      file.name.endsWith('.docx') ||
      file.name.endsWith('.pptx') ||
      file.name.endsWith('.xlsx')
    );

    if (validFiles.length === 0) {
      alert('请上传支持的文件格式：.docx, .pdf, .pptx, .xlsx, .txt, .jpg, .png, .gif, .webp');
      return;
    }

    setUploadingFiles(validFiles);

    validFiles.forEach((_, index) => {
      const fileId = `upload-${index}`;
      setTimeout(() => {
        setUploadProgress((prev) => ({ ...prev, [fileId]: 100 }));
      }, 300);
    });

    setTimeout(() => {
      onFilesSelected(validFiles);
      setUploadingFiles([]);
      setUploadProgress({});
      onClose();
    }, 500);
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-2xl 
                   w-full max-w-2xl mx-4 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            上传文件
          </h2>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 
                       transition-colors duration-200"
          >
            <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
          </button>
        </div>

        <div className="p-6">
          {uploadingFiles.length === 0 ? (
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer 
                         transition-all duration-200
                         ${isDragging
                  ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                  : 'border-gray-300 dark:border-gray-600 hover:border-primary-400 dark:hover:border-primary-500'
                }`}
            >
              <div
                className={`mx-auto w-16 h-16 rounded-full flex items-center justify-center mb-4 
                           ${isDragging
                    ? 'bg-primary-100 dark:bg-primary-900/30'
                    : 'bg-gray-100 dark:bg-gray-700'
                  }`}
              >
                <Upload
                  className={`w-8 h-8 ${isDragging
                      ? 'text-primary-500'
                      : 'text-gray-400 dark:text-gray-500'
                    }`}
                />
              </div>
              <p className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
                {isDragging ? '松开以上传文件' : '拖拽文件到此处上传'}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                或点击选择文件
              </p>
              <p className="text-xs text-gray-400 dark:text-gray-500">
                支持格式：.docx, .pdf, .pptx, .xlsx, .txt, .jpg, .png, .gif, .webp
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {uploadingFiles.map((file, index) => {
                const fileId = `upload-${index}`;
                return (
                  <div
                    key={file.name + file.size}
                    className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-900/50 rounded-lg"
                  >
                    <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                      <File className="w-5 h-5 text-gray-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                        {file.name}
                      </p>
                      <div className="mt-1 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary-500 transition-all duration-300"
                          style={{ width: `${uploadProgress[fileId] || 0}%` }}
                        />
                      </div>
                    </div>
                    {(uploadProgress[fileId] || 0) === 100 && (
                      <CheckCircle className="w-5 h-5 text-green-500" />
                    )}
                  </div>
                );
              })}
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".docx,.pdf,.pptx,.xlsx,.txt,.jpg,.jpeg,.png,.gif,.webp"
            onChange={handleFileSelect}
            className="hidden"
          />
        </div>
      </div>
    </div>
  );
}
