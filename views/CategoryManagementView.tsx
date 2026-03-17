import React, { useState, useEffect } from 'react';
import { Category } from '../types/category';
import { getAllCategories, createCategory, updateCategory, deleteCategory } from '../api/categories';
import { CategoryModal } from '../components/CategoryModal';

export const CategoryManagementView: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      setLoading(true);
      const cats = await getAllCategories();
      setCategories(cats);
    } catch (error) {
      console.error('加载分类失败:', error);
      alert('加载分类失败，请刷新页面重试');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingCategory(null);
    setShowModal(true);
  };

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setShowModal(true);
  };

  const handleSave = async (categoryData: Omit<Category, 'createdAt' | 'updatedAt'>) => {
    try {
      if (editingCategory) {
        await updateCategory(categoryData.id, categoryData);
      } else {
        await createCategory(categoryData);
      }
      await loadCategories();
      setShowModal(false);
      setEditingCategory(null);
    } catch (error: any) {
      alert(error.message || '保存失败，请重试');
    }
  };

  const handleDelete = async (category: Category) => {
    if (!confirm(`确定要删除分类"${category.name}"吗？`)) {
      return;
    }

    try {
      await deleteCategory(category.id);
      await loadCategories();
    } catch (error: any) {
      alert(error.message || '删除失败');
    }
  };

  const handleToggleActive = async (category: Category) => {
    try {
      await updateCategory(category.id, { isActive: !category.isActive });
      await loadCategories();
    } catch (error: any) {
      alert(error.message || '更新失败');
    }
  };

  const filteredCategories = categories.filter(c =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="h-screen flex flex-col bg-slate-100">
      {/* 顶部栏 */}
      <div className="bg-white border-b border-slate-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">分类管理</h1>
            <p className="text-sm text-gray-500 mt-1">管理课程分类，创建、编辑和删除分类</p>
          </div>
          <button
            onClick={handleCreate}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 flex items-center gap-2"
          >
            <span className="material-symbols-outlined">add</span>
            新建分类
          </button>
        </div>

        {/* 搜索框 */}
        <div className="mt-4">
          <div className="relative">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
              search
            </span>
            <input
              type="text"
              placeholder="搜索分类..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg"
            />
          </div>
        </div>
      </div>

      {/* 分类列表 */}
      <div className="flex-1 overflow-y-auto p-6">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="text-gray-400">加载中...</div>
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="flex items-center justify-center h-64">
            <div className="text-center text-gray-400">
              <span className="material-symbols-outlined text-6xl mb-2">category</span>
              <p>{searchTerm ? '未找到匹配的分类' : '暂无分类，点击"新建分类"开始'}</p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCategories.map(category => (
              <div
                key={category.id}
                className="bg-white rounded-xl border border-slate-200 p-4 hover:shadow-lg transition-shadow"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <span
                      className="material-symbols-outlined text-3xl"
                      style={{ color: category.color }}
                    >
                      {category.icon}
                    </span>
                    <div>
                      <h3 className="font-bold text-lg">{category.name}</h3>
                      <p className="text-xs text-gray-500">ID: {category.id}</p>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={category.isActive}
                      onChange={() => handleToggleActive(category)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                  </label>
                </div>

                <p className="text-sm text-gray-600 mb-4">{category.description}</p>

                <div className="flex items-center justify-between text-xs text-gray-400 mb-3">
                  <span>排序: {category.order}</span>
                  <span>{category.isActive ? '已启用' : '已禁用'}</span>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => handleEdit(category)}
                    className="flex-1 px-3 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-sm font-medium flex items-center justify-center gap-1"
                  >
                    <span className="material-symbols-outlined text-sm">edit</span>
                    编辑
                  </button>
                  <button
                    onClick={() => handleDelete(category)}
                    className="flex-1 px-3 py-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg text-sm font-medium flex items-center justify-center gap-1"
                  >
                    <span className="material-symbols-outlined text-sm">delete</span>
                    删除
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 模态框 */}
      {showModal && (
        <CategoryModal
          category={editingCategory}
          onSave={handleSave}
          onClose={() => {
            setShowModal(false);
            setEditingCategory(null);
          }}
        />
      )}
    </div>
  );
};
