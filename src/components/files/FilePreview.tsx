import { useState, useEffect } from 'react';
import { X, Download, ZoomIn, ZoomOut, RotateCw, FileText, Loader2 } from 'lucide-react';
import { FileItem } from '../../types';
import { Button } from '../ui';
import mammoth from 'mammoth';

interface FilePreviewProps {
  file: FileItem;
  isOpen: boolean;
  onClose: () => void;
}

export function FilePreview({ file, isOpen, onClose }: FilePreviewProps) {
  const [scale, setScale] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [docxContent, setDocxContent] = useState<string>('');
  const [docxLoading, setDocxLoading] = useState(false);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
      setScale(1);
      setRotation(0);
      setDocxContent('');
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    const isWord = file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
                   file.type === 'application/msword' ||
                   file.name.toLowerCase().endsWith('.docx') ||
                   file.name.toLowerCase().endsWith('.doc');
    
    if (isWord && file.url) {
      setDocxLoading(true);
      loadDocxContent(file.url);
    }
  }, [file]);

  const loadDocxContent = async (url: string) => {
    try {
      const response = await fetch(url);
      const arrayBuffer = await response.arrayBuffer();
      const result = await mammoth.convertToHtml({ arrayBuffer });
      setDocxContent(result.value);
    } catch (error) {
      console.error('Failed to load docx:', error);
      setDocxContent('<p style="color: red;">无法加载文档内容</p>');
    } finally {
      setDocxLoading(false);
    }
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = file.url;
    link.download = file.name;
    link.click();
  };

  const handleZoomIn = () => setScale((prev) => Math.min(prev + 0.25, 3));
  const handleZoomOut = () => setScale((prev) => Math.max(prev - 0.25, 0.25));
  const handleRotate = () => setRotation((prev) => (prev + 90) % 360);

  const isImage = file.type.startsWith('image/');
  const isPDF = file.type === 'application/pdf';
  const isText = file.type === 'text/plain';
  const isWord = file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
                 file.type === 'application/msword' ||
                 file.name.toLowerCase().endsWith('.docx') ||
                 file.name.toLowerCase().endsWith('.doc');

  const renderPreview = () => {
    if (isImage) {
      return (
        <div className="flex items-center justify-center w-full h-full p-8">
          <img
            src={file.url}
            alt={file.name}
            className="max-w-full max-h-full object-contain transition-transform duration-200"
            style={{
              transform: `scale(${scale}) rotate(${rotation}deg)`,
            }}
          />
        </div>
      );
    }

    if (isPDF) {
      return (
        <div className="w-full h-full">
          <iframe
            src={file.url}
            className="w-full h-full border-0"
            title={file.name}
          />
        </div>
      );
    }

    if (isWord) {
      return (
        <div className="w-full h-full overflow-auto bg-white p-8" style={{ transform: `scale(${scale})`, transformOrigin: 'top left' }}>
          {docxLoading ? (
            <div className="flex items-center justify-center h-64">
              <Loader2 className="w-8 h-8 animate-spin text-primary-500" />
              <span className="ml-2 text-gray-500">正在加载文档...</span>
            </div>
          ) : (
            <div 
              className="prose prose-sm max-w-none dark:prose-invert"
              dangerouslySetInnerHTML={{ __html: docxContent || '<p>无法加载文档内容</p>' }}
              style={{
                fontFamily: 'system-ui, -apple-system, sans-serif',
                lineHeight: '1.6',
                color: '#333',
              }}
            />
          )}
        </div>
      );
    }

    if (isText) {
      return (
        <div className="w-full h-full p-6 overflow-auto">
          <TextPreview url={file.url} />
        </div>
      );
    }

    return (
      <div className="flex flex-col items-center justify-center w-full h-full p-8">
        <div className="w-24 h-24 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center mb-6">
          <FileText className="w-12 h-12 text-gray-400 dark:text-gray-500" />
        </div>
        <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
          无法预览此文件类型
        </h3>
        <p className="text-gray-500 dark:text-gray-400 mb-6 text-center max-w-md">
          该文件类型暂不支持在线预览，请下载后使用相应软件打开。
        </p>
        <Button onClick={handleDownload}>
          <Download className="w-4 h-4 mr-2" />
          下载文件
        </Button>
      </div>
    );
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black/90">
      <div className="flex items-center justify-between px-6 py-4 bg-gray-900 border-b border-gray-700">
        <div className="flex items-center gap-4">
          <h2 className="text-lg font-semibold text-white truncate max-w-md">
            {file.name}
          </h2>
          <span className="text-sm text-gray-400">
            {formatFileSize(file.size)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {(isImage || isWord) && (
            <>
              <button
                onClick={handleZoomOut}
                className="p-2 rounded-lg hover:bg-gray-700 transition-colors"
                title="缩小"
              >
                <ZoomOut className="w-5 h-5 text-gray-300" />
              </button>
              <span className="text-sm text-gray-400 min-w-[60px] text-center">
                {Math.round(scale * 100)}%
              </span>
              <button
                onClick={handleZoomIn}
                className="p-2 rounded-lg hover:bg-gray-700 transition-colors"
                title="放大"
              >
                <ZoomIn className="w-5 h-5 text-gray-300" />
              </button>
              {isImage && (
                <button
                  onClick={handleRotate}
                  className="p-2 rounded-lg hover:bg-gray-700 transition-colors"
                  title="旋转"
                >
                  <RotateCw className="w-5 h-5 text-gray-300" />
                </button>
              )}
              <div className="w-px h-6 bg-gray-700 mx-2" />
            </>
          )}
          <button
            onClick={handleDownload}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg 
                       bg-primary-500 hover:bg-primary-600 text-white 
                       transition-colors text-sm"
          >
            <Download className="w-4 h-4" />
            下载
          </button>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-gray-700 transition-colors"
          >
            <X className="w-5 h-5 text-gray-300" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden bg-gray-950">
        {renderPreview()}
      </div>
    </div>
  );
}

function TextPreview({ url }: { url: string }) {
  const [content, setContent] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch(url)
      .then((res) => res.text())
      .then((text) => {
        setContent(text);
        setLoading(false);
      })
      .catch(() => {
        setError(true);
        setLoading(false);
      });
  }, [url]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-gray-500">无法加载文件内容</p>
      </div>
    );
  }

  return (
    <pre className="text-sm text-gray-300 whitespace-pre-wrap font-mono bg-gray-900 p-4 rounded-lg overflow-auto max-h-full">
      {content}
    </pre>
  );
}

function formatFileSize(bytes: number) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}
