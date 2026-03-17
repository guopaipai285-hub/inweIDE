import React, { useState, useEffect } from 'react';
import { Category } from '../types/category';
import { getAllCategories } from '../api/categories';

interface CategorySelectorProps {
  value: string;
  onChange: (categoryId: string) => void;
  className?: string;
}

export const CategorySelector: React.FC<CategorySelectorProps> = ({ value, onChange, className = '' }) => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      const cats = await getAllCategories();
      setCategories(cats.filter(c => c.isActive));
    } catch (error) {
      console.error('加载分类失败:', error);
    }
  };

  const selectedCategory = categories.find(c => c.id === value);
  const filteredCategories = categories.filter(c =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-3 py-2 border border-slate-300 rounded-lg flex items-center justify-between hover:border-slate-400 transition-colors"
      >
        {selectedCategory ? (
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-xl" style={{ color: selectedCategory.color }}>
              {selectedCategory.icon}
            </span>
            <span>{selectedCategory.name}</span>
          </div>
        ) : (
          <span className="text-gray-400">选择分类</span>
        )}
        <span className="material-symbols-outlined text-gray-400">
          {isOpen ? 'expand_less' : 'expand_more'}
        </span>
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />
          <div className="absolute z-20 mt-1 w-full bg-white border border-slate-200 rounded-lg shadow-lg max-h-80 overflow-hidden">
            <div className="p-2 border-b border-slate-200">
              <input
                type="text"
                placeholder="搜索分类..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                onClick={(e) => e.stopPropagation()}
              />
            </div>
            <div className="overflow-y-auto max-h-64">
              {filteredCategories.map(category => (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => {
                    onChange(category.id);
                    setIsOpen(false);
                    setSearchTerm('');
                  }}
                  className={`w-full px-3 py-2 flex items-center gap-3 hover:bg-slate-50 transition-colors ${
                    value === category.id ? 'bg-slate-100' : ''
                  }`}
                  title={category.description}
                >
                  <span className="material-symbols-outlined text-xl" style={{ color: category.color }}>
                    {category.icon}
                  </span>
                  <div className="flex-1 text-left">
                    <div className="font-medium">{category.name}</div>
                    <div className="text-xs text-gray-500">{category.description}</div>
                  </div>
                  {value === category.id && (
                    <span className="material-symbols-outlined text-indigo-600">check</span>
                  )}
                </button>
              ))}
              {filteredCategories.length === 0 && (
                <div className="px-3 py-4 text-center text-gray-400 text-sm">
                  未找到匹配的分类
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
