import { useState } from 'react';
import {
  FileText,
  Image,
  File,
  Table,
  Presentation,
  MoreVertical,
  Trash2,
  Move,
  Download,
  ExternalLink,
  Loader2,
  Sparkles,
  AlertCircle,
  X,
} from 'lucide-react';
import { FileItem } from '../../types';
import { useFileContext } from '../../context';
import { ConfirmDialog, Modal } from '../ui';

interface FileListItemProps {
  file: FileItem;
  onPreview?: (file: FileItem) => void;
}

const getFileIcon = (type: string, className = "w-5 h-5") => {
  if (type.startsWith('image/')) return <Image className={`${className} text-green-500`} />;
  if (type.includes('pdf')) return <FileText className={`${className} text-red-500`} />;
  if (type.includes('word') || type.includes('document'))
    return <FileText className={`${className} text-blue-500`} />;
  if (type.includes('excel') || type.includes('spreadsheet'))
    return <Table className={`${className} text-emerald-500`} />;
  if (type.includes('powerpoint') || type.includes('presentation'))
    return <Presentation className={`${className} text-orange-500`} />;
  return <File className={`${className} text-gray-500`} />;
};

const formatFileSize = (bytes: number) => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const getFileType = (type: string) => {
  if (type.startsWith('image/')) return '图片';
  if (type.includes('pdf')) return 'PDF';
  if (type.includes('word') || type.includes('document')) return 'Word';
  if (type.includes('excel') || type.includes('spreadsheet')) return 'Excel';
  if (type.includes('powerpoint') || type.includes('presentation')) return 'PPT';
  if (type.includes('text/plain')) return '文本';
  return '其他';
};

const getStatusDisplay = (status: FileItem['status']) => {
  switch (status) {
    case 'parsing':
      return { icon: <Loader2 className="w-3 h-3 animate-spin" />, text: '解析中', color: 'text-blue-500' };
    case 'embedding':
      return { icon: <Loader2 className="w-3 h-3 animate-spin" />, text: '向量化', color: 'text-purple-500' };
    case 'summarizing':
      return { icon: <Sparkles className="w-3 h-3 animate-pulse" />, text: 'AI分析', color: 'text-amber-500' };
    case 'ready':
      return { icon: <Sparkles className="w-3 h-3" />, text: '已分析', color: 'text-green-500' };
    case 'error':
      return { icon: <AlertCircle className="w-3 h-3" />, text: '失败', color: 'text-red-500' };
    default:
      return null;
  }
};

export function FileListItem({ file, onPreview }: FileListItemProps) {
  const { deleteFile, moveFile, categories } = useFileContext();
  const [showMenu, setShowMenu] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showMoveModal, setShowMoveModal] = useState(false);
  const [showSummaryModal, setShowSummaryModal] = useState(false);

  const handleDelete = () => {
    deleteFile(file.id);
    setShowDeleteDialog(false);
  };

  const handleMove = (categoryId: string) => {
    moveFile(file.id, categoryId);
    setShowMoveModal(false);
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = file.url;
    link.download = file.name;
    link.click();
  };

  const handlePreview = () => {
    if (onPreview) {
      onPreview(file);
    } else {
      window.open(file.url, '_blank');
    }
  };

  const statusDisplay = getStatusDisplay(file.status);

  return (
    <>
      <tr className="group hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
        <td className="px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
              {file.thumbnail ? (
                <img
                  src={file.thumbnail}
                  alt={file.name}
                  className="w-8 h-8 object-cover rounded"
                />
              ) : (
                getFileIcon(file.type)
              )}
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate block">
                {file.name}
              </span>
              {file.aiSummary && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowSummaryModal(true);
                  }}
                  className="text-xs text-primary-500 hover:text-primary-600 truncate mt-0.5 block text-left"
                >
                  <Sparkles className="w-3 h-3 inline mr-1" />
                  {file.aiSummary.substring(0, 60)}...
                </button>
              )}
            </div>
          </div>
        </td>
        <td className="px-4 py-3">
          <span className="text-sm text-gray-600 dark:text-gray-400">
            {getFileType(file.type)}
          </span>
        </td>
        <td className="px-4 py-3">
          <span className="text-sm text-gray-600 dark:text-gray-400">
            {formatFileSize(file.size)}
          </span>
        </td>
        <td className="px-4 py-3">
          <span className="text-sm text-gray-600 dark:text-gray-400">
            {formatDate(file.uploadTime)}
          </span>
        </td>
        <td className="px-4 py-3">
          <div className="flex items-center gap-2 justify-end">
            {statusDisplay && (
              <div className={`flex items-center gap-1 text-xs ${statusDisplay.color}`}>
                {statusDisplay.icon}
                <span>{statusDisplay.text}</span>
              </div>
            )}
            <div className="relative flex items-center">
              <button
                onClick={() => setShowMenu(!showMenu)}
                className={`p-1.5 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 
                           transition-colors ${showMenu ? 'opacity-100 bg-gray-200 dark:bg-gray-700' : 'opacity-0 group-hover:opacity-100'}`}
              >
                <MoreVertical className="w-4 h-4 text-gray-600 dark:text-gray-300" />
              </button>

              {showMenu && (
                <div
                  className="absolute right-0 top-full mt-1 z-50 bg-white dark:bg-gray-800 
                             rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 
                             py-1 min-w-[140px]"
                >
                  <button
                    onClick={() => {
                      handlePreview();
                      setShowMenu(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm 
                               hover:bg-gray-100 dark:hover:bg-gray-700 
                               text-gray-700 dark:text-gray-300"
                  >
                    <ExternalLink className="w-4 h-4" />
                    预览
                  </button>
                  <button
                    onClick={() => {
                      handleDownload();
                      setShowMenu(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm 
                               hover:bg-gray-100 dark:hover:bg-gray-700 
                               text-gray-700 dark:text-gray-300"
                  >
                    <Download className="w-4 h-4" />
                    下载
                  </button>
                  {file.aiSummary && (
                    <button
                      onClick={() => {
                        setShowSummaryModal(true);
                        setShowMenu(false);
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-sm 
                                 hover:bg-gray-100 dark:hover:bg-gray-700 
                                 text-gray-700 dark:text-gray-300"
                    >
                      <Sparkles className="w-4 h-4" />
                      查看摘要
                    </button>
                  )}
                  <button
                    onClick={() => {
                      setShowMoveModal(true);
                      setShowMenu(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm 
                               hover:bg-gray-100 dark:hover:bg-gray-700 
                               text-gray-700 dark:text-gray-300"
                  >
                    <Move className="w-4 h-4" />
                    移动到
                  </button>
                  <button
                    onClick={() => {
                      setShowDeleteDialog(true);
                      setShowMenu(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm 
                               hover:bg-red-50 dark:hover:bg-red-900/30 
                               text-red-600 dark:text-red-400"
                  >
                    <Trash2 className="w-4 h-4" />
                    删除
                  </button>
                </div>
              )}
            </div>
          </div>
        </td>
      </tr>

      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        onConfirm={handleDelete}
        title="删除文件"
        message={`确定要删除文件"${file.name}"吗？此操作无法撤销。`}
        confirmText="删除"
      />

      <Modal
        isOpen={showMoveModal}
        onClose={() => setShowMoveModal(false)}
        title="移动文件"
      >
        <div className="space-y-2">
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
            选择目标分类：
          </p>
          {categories
            .filter((cat) => cat.id !== 'all')
            .map((category) => (
              <button
                key={category.id}
                onClick={() => handleMove(category.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg 
                           transition-all duration-200 text-left
                           ${file.category === category.id
                    ? 'bg-primary-100 dark:bg-primary-900/30 border-2 border-primary-500'
                    : 'hover:bg-gray-100 dark:hover:bg-gray-700 border-2 border-transparent'
                  }`}
              >
                <span style={{ color: category.color }}>
                  {getFileIcon(file.type)}
                </span>
                <span className="text-gray-900 dark:text-gray-100">
                  {category.name}
                </span>
                {file.category === category.id && (
                  <span className="ml-auto text-xs text-primary-600 dark:text-primary-400">
                    当前位置
                  </span>
                )}
              </button>
            ))}
        </div>
      </Modal>

      {showSummaryModal && file.aiSummary && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={() => setShowSummaryModal(false)}
        >
          <div 
            className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-2xl 
                       w-full max-w-2xl max-h-[80vh] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-primary-600 dark:text-primary-400" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                    AI 摘要
                  </h2>
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-xs">
                    {file.name}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowSummaryModal(false)}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto max-h-[calc(80vh-80px)]">
              <div className="prose prose-sm dark:prose-invert max-w-none">
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
                  {file.aiSummary}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
