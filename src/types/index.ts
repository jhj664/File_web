export type FileStatus = 'idle' | 'parsing' | 'embedding' | 'summarizing' | 'ready' | 'error';

export interface FileItem {
  id: string;
  name: string;
  size: number;
  type: string;
  category: string;
  uploadTime: string;
  url: string;
  thumbnail?: string;
  contentText?: string;
  aiSummary?: string;
  embedding?: number[];
  status: FileStatus;
  errorMessage?: string;
}

export interface Category {
  id: string;
  name: string;
  icon?: string;
  color?: string;
}

export type ViewMode = 'grid' | 'list';

export type ThemeMode = 'light' | 'dark';

export type ModelProvider = 'deepseek' | 'qwen' | 'siliconflow';

export interface ModelOption {
  id: string;
  name: string;
  description: string;
}

export interface AppSettings {
  apiKey: string;
  baseURL: string;
  modelProvider: ModelProvider;
  chatModel?: string;
  embeddingModel?: string;
}

export const SILICONFLOW_CHAT_MODELS: ModelOption[] = [
  { id: 'deepseek-ai/DeepSeek-V3', name: 'DeepSeek-V3', description: '最新版本，能力最强' },
  { id: 'deepseek-ai/DeepSeek-R1', name: 'DeepSeek-R1', description: '推理增强版' },
  { id: 'Qwen/Qwen2.5-72B-Instruct', name: 'Qwen2.5-72B', description: '通义千问大模型' },
  { id: 'Qwen/Qwen2.5-32B-Instruct', name: 'Qwen2.5-32B', description: '通义千问中等模型' },
  { id: 'THUDM/glm-4-9b-chat', name: 'GLM-4-9B', description: '智谱清言轻量版' },
  { id: 'meta-llama/Llama-3.3-70B-Instruct', name: 'Llama-3.3-70B', description: 'Meta 开源大模型' },
];

export const SILICONFLOW_EMBEDDING_MODELS: ModelOption[] = [
  { id: 'BAAI/bge-large-zh-v1.5', name: 'BGE-Large-ZH', description: '中文向量模型' },
  { id: 'BAAI/bge-m3', name: 'BGE-M3', description: '多语言向量模型' },
  { id: 'netease-youdao/bce-embedding-base_v1', name: 'BCE-Embedding', description: '网易有道向量模型' },
];

export const PROVIDER_CONFIGS: Record<ModelProvider, { baseURL: string; chatModel: string; embeddingModel: string; name: string; description: string }> = {
  deepseek: {
    name: 'DeepSeek',
    description: '性价比高，中文能力强',
    baseURL: 'https://api.deepseek.com',
    chatModel: 'deepseek-chat',
    embeddingModel: 'text-embedding-v3',
  },
  qwen: {
    name: '通义千问',
    description: '阿里云出品，稳定可靠',
    baseURL: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    chatModel: 'qwen-turbo',
    embeddingModel: 'text-embedding-v3',
  },
  siliconflow: {
    name: '硅基流动',
    description: '多模型支持，价格实惠',
    baseURL: 'https://api.siliconflow.cn/v1',
    chatModel: 'deepseek-ai/DeepSeek-V3',
    embeddingModel: 'BAAI/bge-large-zh-v1.5',
  },
};

export interface AppState {
  files: FileItem[];
  categories: Category[];
  selectedCategory: string | null;
  searchQuery: string;
  viewMode: ViewMode;
  theme: ThemeMode;
  settings: AppSettings;
  isAiSearchMode: boolean;
}

export interface FileContextType extends AppState {
  addFile: (file: FileItem) => void;
  addFiles: (files: FileItem[]) => void;
  updateFile: (id: string, updates: Partial<FileItem>) => void;
  deleteFile: (id: string) => void;
  moveFile: (fileId: string, categoryId: string) => void;
  addCategory: (category: Category) => void;
  updateCategory: (id: string, updates: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
  setSelectedCategory: (id: string | null) => void;
  setSearchQuery: (query: string) => void;
  setViewMode: (mode: ViewMode) => void;
  toggleTheme: () => void;
  updateSettings: (settings: Partial<AppSettings>) => void;
  setIsAiSearchMode: (mode: boolean) => void;
}

export const ACCEPTED_FILE_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'text/plain',
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
];

export const FILE_TYPE_ICONS: Record<string, string> = {
  'application/pdf': 'file-text',
  'application/msword': 'file-text',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'file-text',
  'application/vnd.ms-powerpoint': 'presentation',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'presentation',
  'application/vnd.ms-excel': 'table',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'table',
  'text/plain': 'file-text',
  'image/jpeg': 'image',
  'image/png': 'image',
  'image/gif': 'image',
  'image/webp': 'image',
};

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'all', name: '所有文件', icon: 'folder', color: '#6366f1' },
  { id: 'documents', name: '文档', icon: 'file-text', color: '#3b82f6' },
  { id: 'images', name: '图片', icon: 'image', color: '#10b981' },
  { id: 'others', name: '其他', icon: 'file', color: '#6b7280' },
];

export const DEFAULT_SETTINGS: AppSettings = {
  apiKey: '',
  baseURL: PROVIDER_CONFIGS.deepseek.baseURL,
  modelProvider: 'deepseek',
};
