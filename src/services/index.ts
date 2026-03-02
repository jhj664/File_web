export { db, initializeDatabase, getSettings, saveSettings, getAllFiles, getFileById, addFile, addFiles, updateFile, deleteFile, getAllCategories, addCategory, updateCategory, deleteCategory, getFilesWithEmbeddings, searchByEmbedding } from './db';
export { createOpenAIClient, resetClient, generateSummary, generateEmbedding, generateQueryEmbedding, testConnection } from './aiService';
export { extractTextFromFile, isTextExtractable } from './documentParser';
