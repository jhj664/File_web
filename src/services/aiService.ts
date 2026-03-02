import OpenAI from 'openai';
import { AppSettings, PROVIDER_CONFIGS } from '../types';

let openaiClient: OpenAI | null = null;

export function createOpenAIClient(settings: AppSettings): OpenAI {
  if (openaiClient) {
    return openaiClient;
  }
  
  openaiClient = new OpenAI({
    apiKey: settings.apiKey,
    baseURL: settings.baseURL,
    dangerouslyAllowBrowser: true,
  });
  
  return openaiClient;
}

export function resetClient() {
  openaiClient = null;
}

export async function generateSummary(
  settings: AppSettings,
  text: string,
  fileName: string
): Promise<string> {
  if (!settings.apiKey) {
    throw new Error('请先在设置中配置 API Key');
  }

  const client = createOpenAIClient(settings);
  const model = settings.chatModel || PROVIDER_CONFIGS[settings.modelProvider].chatModel;

  const truncatedText = text.slice(0, 8000);

  const response = await client.chat.completions.create({
    model,
    messages: [
      {
        role: 'system',
        content: '你是一个专业的文档助手。请用简洁、清晰的语言总结文档的核心内容。总结应该包含：1. 文档主题 2. 关键要点 3. 重要结论（如有）。请用中文回答。',
      },
      {
        role: 'user',
        content: `请总结以下文档内容（文件名：${fileName}）：\n\n${truncatedText}`,
      },
    ],
    max_tokens: 500,
    temperature: 0.3,
  });

  return response.choices[0]?.message?.content || '无法生成摘要';
}

export async function generateEmbedding(
  settings: AppSettings,
  text: string
): Promise<number[]> {
  if (!settings.apiKey) {
    throw new Error('请先在设置中配置 API Key');
  }

  const client = createOpenAIClient(settings);
  const model = settings.embeddingModel || PROVIDER_CONFIGS[settings.modelProvider].embeddingModel;

  const truncatedText = text.slice(0, 8000);

  const response = await client.embeddings.create({
    model,
    input: truncatedText,
  });

  return response.data[0]?.embedding || [];
}

export async function generateQueryEmbedding(
  settings: AppSettings,
  query: string
): Promise<number[]> {
  if (!settings.apiKey) {
    throw new Error('请先在设置中配置 API Key');
  }

  const client = createOpenAIClient(settings);
  const model = settings.embeddingModel || PROVIDER_CONFIGS[settings.modelProvider].embeddingModel;

  const response = await client.embeddings.create({
    model,
    input: query,
  });

  return response.data[0]?.embedding || [];
}

export async function testConnection(settings: AppSettings): Promise<boolean> {
  try {
    if (!settings.apiKey) {
      return false;
    }

    const client = createOpenAIClient(settings);
    const model = settings.chatModel || PROVIDER_CONFIGS[settings.modelProvider].chatModel;

    await client.chat.completions.create({
      model,
      messages: [{ role: 'user', content: 'Hi' }],
      max_tokens: 5,
    });

    return true;
  } catch {
    return false;
  }
}
