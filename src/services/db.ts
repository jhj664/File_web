import Dexie, { Table } from 'dexie';
import { FileItem, Category, AppSettings, DEFAULT_CATEGORIES, DEFAULT_SETTINGS } from '../types';

export class FileDatabase extends Dexie {
  files!: Table<FileItem>;
  categories!: Table<Category>;
  settings!: Table<AppSettings & { id: string }>;

  constructor() {
    super('FileManagerDB');
    
    this.version(1).stores({
      files: 'id, name, type, category, uploadTime, status',
      categories: 'id, name',
      settings: 'id',
    });
  }
}

export const db = new FileDatabase();

export async function initializeDatabase(): Promise<void> {
  try {
    await db.open();
    
    const categoriesCount = await db.categories.count();
    if (categoriesCount === 0) {
      await db.categories.bulkAdd(DEFAULT_CATEGORIES);
    }

    const settings = await db.settings.get('app');
    if (!settings) {
      await db.settings.add({ id: 'app', ...DEFAULT_SETTINGS });
    }
    
    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Database initialization error:', error);
    throw error;
  }
}

export async function getSettings(): Promise<AppSettings> {
  try {
    const settings = await db.settings.get('app');
    if (!settings) {
      return DEFAULT_SETTINGS;
    }
    const { id, ...appSettings } = settings;
    return appSettings;
  } catch (error) {
    console.error('Error getting settings:', error);
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(settings: Partial<AppSettings>): Promise<void> {
  try {
    const current = await getSettings();
    await db.settings.put({ id: 'app', ...current, ...settings });
  } catch (error) {
    console.error('Error saving settings:', error);
    throw error;
  }
}

export async function getAllFiles(): Promise<FileItem[]> {
  try {
    const files = await db.files.toArray();
    console.log(`Loaded ${files.length} files from database`);
    return files;
  } catch (error) {
    console.error('Error loading files:', error);
    return [];
  }
}

export async function getFileById(id: string): Promise<FileItem | undefined> {
  return db.files.get(id);
}

export async function addFile(file: FileItem): Promise<string> {
  try {
    const result = await db.files.add(file);
    console.log(`File added: ${file.name}`);
    return result as string;
  } catch (error) {
    console.error('Error adding file:', error);
    throw error;
  }
}

export async function addFiles(files: FileItem[]): Promise<void> {
  try {
    await db.files.bulkAdd(files);
    console.log(`Added ${files.length} files to database`);
  } catch (error) {
    console.error('Error adding files:', error);
    throw error;
  }
}

export async function updateFile(id: string, updates: Partial<FileItem>): Promise<void> {
  try {
    await db.files.update(id, updates);
  } catch (error) {
    console.error('Error updating file:', error);
    throw error;
  }
}

export async function deleteFile(id: string): Promise<void> {
  try {
    await db.files.delete(id);
  } catch (error) {
    console.error('Error deleting file:', error);
    throw error;
  }
}

export async function getAllCategories(): Promise<Category[]> {
  try {
    return await db.categories.toArray();
  } catch (error) {
    console.error('Error loading categories:', error);
    return [];
  }
}

export async function addCategory(category: Category): Promise<void> {
  await db.categories.add(category);
}

export async function updateCategory(id: string, updates: Partial<Category>): Promise<void> {
  await db.categories.update(id, updates);
}

export async function deleteCategory(id: string): Promise<void> {
  await db.categories.delete(id);
}

export async function getFilesWithEmbeddings(): Promise<FileItem[]> {
  try {
    const allFiles = await db.files.toArray();
    return allFiles.filter(f => f.embedding && f.embedding.length > 0);
  } catch (error) {
    console.error('Error getting files with embeddings:', error);
    return [];
  }
}

export async function searchByEmbedding(queryEmbedding: number[], topK: number = 5): Promise<{ file: FileItem; similarity: number }[]> {
  const files = await getFilesWithEmbeddings();
  
  const results = files
    .filter(f => f.embedding && f.embedding.length > 0)
    .map(file => ({
      file,
      similarity: cosineSimilarity(queryEmbedding, file.embedding!),
    }))
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, topK);
  
  return results;
}

function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) return 0;
  
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  
  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  
  if (normA === 0 || normB === 0) return 0;
  
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}
