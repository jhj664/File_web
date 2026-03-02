import { Upload, FileText } from 'lucide-react';

interface EmptyStateProps {
  onUploadClick: () => void;
}

export function EmptyState({ onUploadClick }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center h-full py-20">
      <div className="w-24 h-24 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-6">
        <FileText className="w-12 h-12 text-gray-400 dark:text-gray-500" />
      </div>
      <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
        暂无文件
      </h3>
      <p className="text-gray-500 dark:text-gray-400 mb-6 text-center max-w-sm">
        拖拽文件到此处上传，或点击下方按钮选择文件
      </p>
      <button
        onClick={onUploadClick}
        className="flex items-center gap-2 px-6 py-3 bg-primary-500 hover:bg-primary-600 
                   text-white rounded-lg font-medium transition-colors duration-200"
      >
        <Upload className="w-5 h-5" />
        上传文件
      </button>
    </div>
  );
}
