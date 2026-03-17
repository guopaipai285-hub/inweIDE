import { Category, CategoryStore } from '../types/category';
import { DEFAULT_CATEGORIES } from '../utils/categoryMigration';

const STORAGE_KEY = 'futureide_categories_v1';

// 模拟数据库
let categoryStore: CategoryStore = {
  categories: {}
};

// 初始化分类数据
function initializeCategories() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    categoryStore = JSON.parse(stored);
  } else {
    // 首次加载，使用默认分类
    categoryStore.categories = {};
    DEFAULT_CATEGORIES.forEach(cat => {
      categoryStore.categories[cat.id] = cat;
    });
    saveToStorage();
  }
}

// 保存到 localStorage
function saveToStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(categoryStore));
}

// 获取所有分类（按 order 排序）
export async function getAllCategories(): Promise<Category[]> {
  initializeCategories();
  const categories = Object.values(categoryStore.categories);
  return categories.sort((a, b) => a.order - b.order);
}

// 获取单个分类
export async function getCategoryById(id: string): Promise<Category | null> {
  initializeCategories();
  return categoryStore.categories[id] || null;
}

// 创建分类
export async function createCategory(category: Omit<Category, 'createdAt' | 'updatedAt'>): Promise<Category> {
  initializeCategories();

  if (categoryStore.categories[category.id]) {
    throw new Error('分类 ID 已存在');
  }

  const newCategory: Category = {
    ...category,
    createdAt: Date.now(),
    updatedAt: Date.now()
  };

  categoryStore.categories[category.id] = newCategory;
  saveToStorage();

  return newCategory;
}

// 更新分类
export async function updateCategory(id: string, updates: Partial<Omit<Category, 'id' | 'createdAt'>>): Promise<Category> {
  initializeCategories();

  const existing = categoryStore.categories[id];
  if (!existing) {
    throw new Error('分类不存在');
  }

  const updated: Category = {
    ...existing,
    ...updates,
    updatedAt: Date.now()
  };

  categoryStore.categories[id] = updated;
  saveToStorage();

  return updated;
}

// 删除分类（需检查是否有课程使用）
export async function deleteCategory(id: string): Promise<void> {
  initializeCategories();

  if (!categoryStore.categories[id]) {
    throw new Error('分类不存在');
  }

  // 检查是否有课程使用该分类
  const coursesUsingCategory = await checkCategoryUsage(id);
  if (coursesUsingCategory > 0) {
    throw new Error(`无法删除：有 ${coursesUsingCategory} 个课程正在使用此分类`);
  }

  delete categoryStore.categories[id];
  saveToStorage();
}

// 检查分类使用情况
async function checkCategoryUsage(categoryId: string): Promise<number> {
  // 从 constants.ts 的 PROJECTS 中检查
  const projectsJson = localStorage.getItem('futureide_projects_v1');
  if (projectsJson) {
    const projects = JSON.parse(projectsJson);
    return projects.filter((p: any) => p.category === categoryId).length;
  }
  return 0;
}
