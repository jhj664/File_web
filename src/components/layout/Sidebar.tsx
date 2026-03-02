import React, { useState } from 'react';
import {
  Folder,
  FileText,
  Image,
  File,
  Plus,
  MoreHorizontal,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useFileContext, generateId } from '../../context';
import { Category } from '../../types';
import { Modal, Button, Input, ConfirmDialog } from '../ui';

const iconMap: Record<string, React.ReactNode> = {
  folder: <Folder className="w-5 h-5" />,
  'file-text': <FileText className="w-5 h-5" />,
  image: <Image className="w-5 h-5" />,
  file: <File className="w-5 h-5" />,
};

const colorOptions = [
  '#ef4444',
  '#f97316',
  '#eab308',
  '#22c55e',
  '#14b8a6',
  '#3b82f6',
  '#6366f1',
  '#a855f7',
  '#ec4899',
];

export function Sidebar() {
  const {
    categories,
    selectedCategory,
    setSelectedCategory,
    addCategory,
    updateCategory,
    deleteCategory,
    files,
  } = useFileContext();

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryColor, setNewCategoryColor] = useState(colorOptions[0]);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);

  const getFileCount = (categoryId: string) => {
    if (categoryId === 'all') return files.length;
    return files.filter((f) => f.category === categoryId).length;
  };

  const handleAddCategory = () => {
    if (!newCategoryName.trim()) return;
    addCategory({
      id: generateId(),
      name: newCategoryName.trim(),
      icon: 'folder',
      color: newCategoryColor,
    });
    setNewCategoryName('');
    setNewCategoryColor(colorOptions[0]);
    setIsAddModalOpen(false);
  };

  const handleEditCategory = () => {
    if (!editingCategory || !newCategoryName.trim()) return;
    updateCategory(editingCategory.id, {
      name: newCategoryName.trim(),
      color: newCategoryColor,
    });
    setEditingCategory(null);
    setNewCategoryName('');
    setIsEditModalOpen(false);
  };

  const handleDeleteCategory = () => {
    if (!deletingCategory) return;
    deleteCategory(deletingCategory.id);
    setDeletingCategory(null);
    setIsDeleteDialogOpen(false);
  };

  const openEditModal = (category: Category) => {
    setEditingCategory(category);
    setNewCategoryName(category.name);
    setNewCategoryColor(category.color || colorOptions[0]);
    setIsEditModalOpen(true);
    setActiveMenu(null);
  };

  const openDeleteDialog = (category: Category) => {
    setDeletingCategory(category);
    setIsDeleteDialogOpen(true);
    setActiveMenu(null);
  };

  return (
    <>
      <aside
        className={`h-full bg-gray-100 dark:bg-gray-800/50 border-r border-gray-200 
                   dark:border-gray-700 flex flex-col transition-all duration-300 ease-in-out
                   ${isCollapsed ? 'w-16' : 'w-60'}`}
      >
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          {!isCollapsed && (
            <h2 className="text-sm font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
              分类
            </h2>
          )}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-1.5 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 
                       transition-colors duration-200"
          >
            {isCollapsed ? (
              <ChevronRight className="w-4 h-4 text-gray-500" />
            ) : (
              <ChevronLeft className="w-4 h-4 text-gray-500" />
            )}
          </button>
        </div>

        {!isCollapsed && (
          <div className="p-3">
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg 
                       bg-primary-500 hover:bg-primary-600 text-white 
                       transition-colors duration-200"
            >
              <Plus className="w-4 h-4" />
              <span className="text-sm font-medium">新建分类</span>
            </button>
          </div>
        )}

        <nav className="flex-1 overflow-y-auto scrollbar-thin p-2">
          {categories.map((category) => (
            <div key={category.id} className="relative group">
              <button
                onClick={() => setSelectedCategory(category.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg 
                           transition-all duration-200 mb-1
                           ${selectedCategory === category.id
                    ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300'
                    : 'hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'
                  }`}
              >
                <span
                  style={{ color: category.color }}
                  className={isCollapsed ? 'mx-auto' : ''}
                >
                  {iconMap[category.icon || 'folder']}
                </span>
                {!isCollapsed && (
                  <>
                    <span className="flex-1 text-left text-sm font-medium truncate">
                      {category.name}
                    </span>
                    <span
                      className="text-xs text-gray-500 dark:text-gray-400 
                               bg-gray-200 dark:bg-gray-600 px-2 py-0.5 rounded-full"
                    >
                      {getFileCount(category.id)}
                    </span>
                    {category.id !== 'all' && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveMenu(activeMenu === category.id ? null : category.id);
                        }}
                        className="opacity-0 group-hover:opacity-100 p-1 rounded 
                                 hover:bg-gray-300 dark:hover:bg-gray-600 
                                 transition-all duration-200"
                      >
                        <MoreHorizontal className="w-4 h-4" />
                      </button>
                    )}
                  </>
                )}
              </button>

              {activeMenu === category.id && category.id !== 'all' && (
                <div
                  className="absolute right-0 top-full mt-1 z-10 
                           bg-white dark:bg-gray-800 rounded-lg shadow-lg 
                           border border-gray-200 dark:border-gray-700 
                           py-1 min-w-[120px]"
                >
                  <button
                    onClick={() => openEditModal(category)}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm 
                             hover:bg-gray-100 dark:hover:bg-gray-700 
                             text-gray-700 dark:text-gray-300"
                  >
                    <Pencil className="w-4 h-4" />
                    重命名
                  </button>
                  <button
                    onClick={() => openDeleteDialog(category)}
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
          ))}
        </nav>
      </aside>

      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="新建分类"
      >
        <div className="space-y-4">
          <Input
            label="分类名称"
            value={newCategoryName}
            onChange={(e) => setNewCategoryName(e.target.value)}
            placeholder="输入分类名称..."
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              颜色标签
            </label>
            <div className="flex flex-wrap gap-2">
              {colorOptions.map((color) => (
                <button
                  key={color}
                  onClick={() => setNewCategoryColor(color)}
                  className={`w-8 h-8 rounded-full transition-transform duration-200 
                           ${newCategoryColor === color
                      ? 'ring-2 ring-offset-2 ring-gray-400 scale-110'
                      : 'hover:scale-105'
                    }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setIsAddModalOpen(false)}>
              取消
            </Button>
            <Button onClick={handleAddCategory} disabled={!newCategoryName.trim()}>
              创建
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setEditingCategory(null);
        }}
        title="重命名分类"
      >
        <div className="space-y-4">
          <Input
            label="分类名称"
            value={newCategoryName}
            onChange={(e) => setNewCategoryName(e.target.value)}
            placeholder="输入分类名称..."
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              颜色标签
            </label>
            <div className="flex flex-wrap gap-2">
              {colorOptions.map((color) => (
                <button
                  key={color}
                  onClick={() => setNewCategoryColor(color)}
                  className={`w-8 h-8 rounded-full transition-transform duration-200 
                           ${newCategoryColor === color
                      ? 'ring-2 ring-offset-2 ring-gray-400 scale-110'
                      : 'hover:scale-105'
                    }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button
              variant="secondary"
              onClick={() => {
                setIsEditModalOpen(false);
                setEditingCategory(null);
              }}
            >
              取消
            </Button>
            <Button onClick={handleEditCategory} disabled={!newCategoryName.trim()}>
              保存
            </Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => {
          setIsDeleteDialogOpen(false);
          setDeletingCategory(null);
        }}
        onConfirm={handleDeleteCategory}
        title="删除分类"
        message={`确定要删除分类"${deletingCategory?.name}"吗？该分类下的文件将被移动到"其他"分类。`}
        confirmText="删除"
      />
    </>
  );
}
