import React, { useState, useEffect } from 'react';
import { Category } from '../types/category';

interface CategoryModalProps {
  category?: Category | null;
  onSave: (category: Omit<Category, 'createdAt' | 'updatedAt'>) => void;
  onClose: () => void;
}

const PRESET_COLORS = [
  '#3B82F6', '#8B5CF6', '#EC4899', '#F59E0B',
  '#06B6D4', '#EF4444', '#10B981', '#6366F1',
  '#F97316', '#14B8A6', '#8B5CF6', '#F43F5E'
];

const COMMON_ICONS = [
  'sensors', 'smart_toy', 'psychology', 'palette',
  'bar_chart', 'brush', 'flight', 'touch_app',
  'code', 'science', 'architecture', 'camera_alt',
  'music_note', 'sports_esports', 'school', 'lightbulb'
];

export const CategoryModal: React.FC<CategoryModalProps> = ({ category, onSave, onClose }) => {
  const [formData, setFormData] = useState({
    id: category?.id || '',
    name: category?.name || '',
    description: category?.description || '',
    color: category?.color || PRESET_COLORS[0],
    icon: category?.icon || COMMON_ICONS[0],
    order: category?.order || 99,
    isActive: category?.isActive ?? true
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.id.trim()) {
      newErrors.id = 'ID 不能为空';
    } else if (!/^[a-z0-9_]+$/.test(formData.id)) {
      newErrors.id = 'ID 只能包含小写字母、数字和下划线';
    }

    if (!formData.name.trim()) {
      newErrors.name = '名称不能为空';
    } else if (formData.name.length > 20) {
      newErrors.name = '名称不能超过 20 个字符';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onSave(formData);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-bold">
            {category ? '编辑分类' : '创建新分类'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* ID */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              分类 ID <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.id}
              onChange={(e) => setFormData({ ...formData, id: e.target.value })}
              disabled={!!category}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg disabled:bg-gray-100"
              placeholder="例如: iot, robotics"
            />
            {errors.id && <p className="text-red-500 text-xs mt-1">{errors.id}</p>}
          </div>

          {/* 名称 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              分类名称 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              placeholder="例如: 物联网"
              maxLength={20}
            />
            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
          </div>

          {/* 描述 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              描述
            </label>
            <input
              type="text"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              placeholder="例如: 智能设备与传感器应用"
            />
          </div>

          {/* 颜色选择 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              主题色
            </label>
            <div className="flex gap-2 flex-wrap mb-2">
              {PRESET_COLORS.map(color => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setFormData({ ...formData, color })}
                  className={`w-10 h-10 rounded-lg border-2 transition-all ${
                    formData.color === color ? 'border-gray-900 scale-110' : 'border-gray-300'
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
            <input
              type="color"
              value={formData.color}
              onChange={(e) => setFormData({ ...formData, color: e.target.value })}
              className="w-full h-10 rounded-lg border border-slate-300"
            />
          </div>

          {/* 图标选择 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              图标
            </label>
            <div className="grid grid-cols-8 gap-2">
              {COMMON_ICONS.map(icon => (
                <button
                  key={icon}
                  type="button"
                  onClick={() => setFormData({ ...formData, icon })}
                  className={`p-2 rounded-lg border-2 transition-all ${
                    formData.icon === icon ? 'border-indigo-600 bg-indigo-50' : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  <span className="material-symbols-outlined text-2xl" style={{ color: formData.color }}>
                    {icon}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* 预览 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              预览效果
            </label>
            <div className="border border-slate-300 rounded-lg p-4 flex items-center gap-3">
              <span className="material-symbols-outlined text-3xl" style={{ color: formData.color }}>
                {formData.icon}
              </span>
              <div>
                <div className="font-bold text-lg">{formData.name || '分类名称'}</div>
                <div className="text-sm text-gray-500">{formData.description || '分类描述'}</div>
              </div>
            </div>
          </div>

          {/* 排序和状态 */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                排序权重
              </label>
              <input
                type="number"
                value={formData.order}
                onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                状态
              </label>
              <label className="flex items-center gap-2 px-3 py-2 border border-slate-300 rounded-lg cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="w-4 h-4"
                />
                <span>启用</span>
              </label>
            </div>
          </div>

          {/* 按钮 */}
          <div className="flex gap-3 justify-end pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50"
            >
              取消
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
            >
              {category ? '保存' : '创建'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
