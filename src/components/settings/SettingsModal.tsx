import { useState, useEffect } from 'react';
import { Settings, Key, Globe, Check, AlertCircle, Loader2, ChevronDown, ChevronUp, Sparkles, Zap } from 'lucide-react';
import { Modal, Button, Input } from '../ui';
import { useFileContext } from '../../context';
import { PROVIDER_CONFIGS, ModelProvider, SILICONFLOW_CHAT_MODELS, SILICONFLOW_EMBEDDING_MODELS, ModelOption } from '../../types';
import { testConnection, resetClient } from '../../services';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PROVIDER_LINKS: Record<ModelProvider, string> = {
  deepseek: 'platform.deepseek.com',
  qwen: 'dashscope.console.aliyun.com',
  siliconflow: 'cloud.siliconflow.cn',
};

export function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const { settings, updateSettings } = useFileContext();
  const [apiKey, setApiKey] = useState(settings.apiKey);
  const [provider, setProvider] = useState<ModelProvider>(settings.modelProvider);
  const [chatModel, setChatModel] = useState(settings.chatModel || PROVIDER_CONFIGS[settings.modelProvider].chatModel);
  const [embeddingModel, setEmbeddingModel] = useState(settings.embeddingModel || PROVIDER_CONFIGS[settings.modelProvider].embeddingModel);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<'success' | 'error' | null>(null);
  const [showChatModels, setShowChatModels] = useState(false);
  const [showEmbeddingModels, setShowEmbeddingModels] = useState(false);

  useEffect(() => {
    setApiKey(settings.apiKey);
    setProvider(settings.modelProvider);
    setChatModel(settings.chatModel || PROVIDER_CONFIGS[settings.modelProvider].chatModel);
    setEmbeddingModel(settings.embeddingModel || PROVIDER_CONFIGS[settings.modelProvider].embeddingModel);
  }, [settings, isOpen]);

  const handleProviderChange = (newProvider: ModelProvider) => {
    setProvider(newProvider);
    setChatModel(PROVIDER_CONFIGS[newProvider].chatModel);
    setEmbeddingModel(PROVIDER_CONFIGS[newProvider].embeddingModel);
    setTestResult(null);
    setShowChatModels(false);
    setShowEmbeddingModels(false);
  };

  const handleSave = () => {
    const newBaseURL = PROVIDER_CONFIGS[provider].baseURL;
    updateSettings({
      apiKey,
      modelProvider: provider,
      baseURL: newBaseURL,
      chatModel,
      embeddingModel,
    });
    resetClient();
    onClose();
  };

  const handleTest = async () => {
    if (!apiKey.trim()) {
      setTestResult('error');
      return;
    }

    setIsTesting(true);
    setTestResult(null);

    const testSettings = {
      apiKey,
      baseURL: PROVIDER_CONFIGS[provider].baseURL,
      modelProvider: provider,
      chatModel,
    };

    const result = await testConnection(testSettings);
    setTestResult(result ? 'success' : 'error');
    setIsTesting(false);
  };

  const renderModelSelector = (
    models: ModelOption[],
    selectedModel: string,
    onSelect: (model: string) => void,
    isExpanded: boolean,
    onToggle: () => void,
    icon: React.ReactNode,
    label: string
  ) => {
    const selectedModelInfo = models.find(m => m.id === selectedModel);
    
    return (
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          <div className="flex items-center gap-2">
            {icon}
            {label}
          </div>
        </label>
        <button
          onClick={onToggle}
          className="w-full p-3 rounded-lg border border-gray-200 dark:border-gray-700 
                     hover:border-gray-300 dark:hover:border-gray-600 transition-colors text-left"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                {selectedModelInfo?.name || selectedModel}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {selectedModelInfo?.description || selectedModel}
              </p>
            </div>
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </button>
        {isExpanded && (
          <div className="space-y-1 max-h-48 overflow-y-auto">
            {models.map((model) => (
              <button
                key={model.id}
                onClick={() => {
                  onSelect(model.id);
                  onToggle();
                }}
                className={`w-full p-2 rounded-lg text-left transition-colors
                           ${selectedModel === model.id
                    ? 'bg-primary-50 dark:bg-primary-900/20 border border-primary-500'
                    : 'hover:bg-gray-50 dark:hover:bg-gray-800'
                  }`}
              >
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                  {model.name}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {model.description}
                </p>
              </button>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="AI 设置">
      <div className="space-y-6">
        <div className="flex items-center gap-3 p-4 bg-primary-50 dark:bg-primary-900/20 rounded-lg">
          <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
            <Settings className="w-5 h-5 text-primary-600 dark:text-primary-400" />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
              配置 AI 服务
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              支持多种国内大模型，使用 OpenAI 兼容接口
            </p>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4" />
              服务提供商
            </div>
          </label>
          <div className="grid grid-cols-1 gap-2">
            {(Object.keys(PROVIDER_CONFIGS) as ModelProvider[]).map((p) => {
              const config = PROVIDER_CONFIGS[p];
              return (
                <button
                  key={p}
                  onClick={() => handleProviderChange(p)}
                  className={`p-3 rounded-lg border-2 transition-all duration-200 text-left
                             ${provider === p
                      ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                      : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                    }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-gray-900 dark:text-gray-100">
                      {config.name}
                    </span>
                    {provider === p && (
                      <Check className="w-4 h-4 text-primary-500" />
                    )}
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {config.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {provider === 'siliconflow' && (
          <div className="space-y-4 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-500" />
              硅基流动模型选择
            </p>
            {renderModelSelector(
              SILICONFLOW_CHAT_MODELS,
              chatModel,
              setChatModel,
              showChatModels,
              () => setShowChatModels(!showChatModels),
              <Sparkles className="w-4 h-4 text-purple-500" />,
              '对话模型 (用于总结)'
            )}
            {renderModelSelector(
              SILICONFLOW_EMBEDDING_MODELS,
              embeddingModel,
              setEmbeddingModel,
              showEmbeddingModels,
              () => setShowEmbeddingModels(!showEmbeddingModels),
              <Zap className="w-4 h-4 text-blue-500" />,
              '向量模型 (用于搜索)'
            )}
          </div>
        )}

        <div>
          <Input
            label={
              <div className="flex items-center gap-2">
                <Key className="w-4 h-4" />
                API Key
              </div>
            }
            type="password"
            value={apiKey}
            onChange={(e) => {
              setApiKey(e.target.value);
              setTestResult(null);
            }}
            placeholder="sk-..."
          />
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            获取地址: {PROVIDER_LINKS[provider]}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            onClick={handleTest}
            disabled={isTesting || !apiKey.trim()}
          >
            {isTesting ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : null}
            测试连接
          </Button>
          
          {testResult === 'success' && (
            <div className="flex items-center gap-1 text-green-600 dark:text-green-400">
              <Check className="w-4 h-4" />
              <span className="text-sm">连接成功</span>
            </div>
          )}
          
          {testResult === 'error' && (
            <div className="flex items-center gap-1 text-red-600 dark:text-red-400">
              <AlertCircle className="w-4 h-4" />
              <span className="text-sm">连接失败</span>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
          <Button variant="secondary" onClick={onClose}>
            取消
          </Button>
          <Button onClick={handleSave}>
            保存设置
          </Button>
        </div>
      </div>
    </Modal>
  );
}
