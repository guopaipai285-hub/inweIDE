# 课程创建器集成与图片压缩方案

## 背景与目标

### 问题描述
1. **课程创建器集成**: futureide-course-creator 是一个独立的教师课程创建工具，需要集成到主站 futureide_V1.7 中
2. **图片体积问题**: 当前主站使用 base64 存储图片到 localStorage，导致严重的体积和性能问题

### 核心需求
- 将课程创建器的数据结构调整为适配主站的 CourseConfig 格式
- 实现自动图片压缩机制，解决图片体积臃肿问题
- 保持课程创建器的完整功能流程

---

## 一、课程创建器集成方案

### 1.1 数据结构对比分析

**课程创建器 (CourseDraft)**:
- 支持 4 种课程类型: pbl, standard, activity, club
- 分阶段录入: basicInfo → coreDesign/quickDesign → preview → resources
- 使用 WaterfallTemplate 生成课程内容
- 数据存储在 localStorage: `course-draft-v2-{courseType}-{topicId}`

**主站 (CourseConfig)**:
- 固定 4 周 16 课时结构
- 每课时包含多个 sections，每个 section 包含多个 ContentBlock
- 支持 12 种内容块类型
- 数据存储在 localStorage: `futureide_courses_v1`

### 1.2 集成策略

**方案: 作为独立视图集成 + 数据转换层**

#### 路由配置
在主站 App.tsx 中添加新视图:
```typescript
view === 'course_creator' → CourseCreatorView (新增)
```

#### 数据转换流程
```
CourseDraft (课程创建器)
  ↓ [转换函数]
CourseConfig (主站格式)
  ↓ [保存]
futureide_courses_v1 (主站存储)
```

### 1.3 关键文件路径

**需要迁移的核心文件**:
- `/futureide-course-creator/src/app/course-dev/CourseDraftContext.tsx` → 状态管理
- `/futureide-course-creator/src/app/course-dev/page.tsx` → 类型选择页
- `/futureide-course-creator/src/app/course-dev/basic/page.tsx` → 基础信息录入
- `/futureide-course-creator/src/app/course-dev/design/page.tsx` → PBL 设计
- `/futureide-course-creator/src/app/course-dev/quick-design/page.tsx` → 快速录入
- `/futureide-course-creator/src/app/course-dev/preview/page.tsx` → 预览与发布
- `/futureide-course-creator/src/app/course-dev/preview/waterfallTemplate.ts` → 模板生成

**主站需要修改的文件**:
- `/futureide_V1.7/App.tsx` → 添加路由
- `/futureide_V1.7/components/Sidebar.tsx` → 添加入口
- `/futureide_V1.7/types/course.ts` → 可能需要扩展类型

**需要新建的文件**:
- `/futureide_V1.7/views/CourseCreatorView.tsx` → 课程创建器主视图
- `/futureide_V1.7/utils/courseConverter.ts` → 数据转换工具
- `/futureide_V1.7/utils/imageCompression.ts` → 图片压缩工具

---

## 二、图片压缩方案

### 2.1 当前问题分析

**存储方式**:
- 直接存储 base64 DataURL 到 localStorage
- localStorage 容量限制: 5-10MB
- base64 编码增加 33% 体积

**影响范围**:
- Week2MechanicalView.tsx (第620-719行): 舵机拆解照片
- Week3AestheticsAIView.tsx (第407-415行): 设计草图
- ProjectDetailView.tsx (第402-497行): 团队Logo、情绪板

### 2.2 解决方案: 前端压缩 + localStorage

**技术选型**: browser-image-compression

**压缩参数**:
- maxSizeMB: 0.5 (压缩到 500KB)
- maxWidthOrHeight: 1920 (最大尺寸)
- useWebWorker: true (使用 Web Worker)
- fileType: 'image/webp' (转换为 WebP)

**预期效果**: 体积减少 70-90%

### 2.3 实施步骤

#### 步骤 1: 安装依赖
```bash
npm install browser-image-compression
```

#### 步骤 2: 创建压缩工具
创建 `/futureide_V1.7/utils/imageCompression.ts`:
```typescript
import imageCompression from 'browser-image-compression';

export async function compressImage(file: File): Promise<string> {
  // 检查文件大小
  if (file.size > 10 * 1024 * 1024) {
    throw new Error('图片文件不能超过 10MB');
  }

  const options = {
    maxSizeMB: 0.5,
    maxWidthOrHeight: 1920,
    useWebWorker: true,
    fileType: 'image/webp'
  };

  const compressed = await imageCompression(file, options);

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(compressed);
  });
}
```

#### 步骤 3: 修改上传组件
在以下文件中替换图片上传逻辑:
- Week2MechanicalView.tsx
- Week3AestheticsAIView.tsx
- ProjectDetailView.tsx

修改模式:
```typescript
// 原代码
const reader = new FileReader();
reader.onload = () => {
  const dataUrl = String(reader.result ?? '');
  onSubmit(dataUrl);
};
reader.readAsDataURL(file);

// 新代码
import { compressImage } from '../utils/imageCompression';

try {
  const compressedDataUrl = await compressImage(file);
  onSubmit(compressedDataUrl);
} catch (error) {
  alert(error.message);
}
```

#### 步骤 4: 添加上传进度提示
在上传组件中添加:
- 文件大小检查提示
- 压缩进度显示
- 压缩前后体积对比

---

## 三、数据转换实现

### 3.1 转换函数设计

创建 `/futureide_V1.7/utils/courseConverter.ts`:

```typescript
import { CourseConfig, WeekConfig, LessonConfig, CourseContentBlock } from '../types/course';
import { CourseDraft, CourseWaterfallTemplate } from '../views/course-creator/types';

export function convertDraftToCourseConfig(
  draft: CourseDraft,
  template: CourseWaterfallTemplate,
  user: User
): CourseConfig {
  // 1. 基础信息映射
  const courseConfig: CourseConfig = {
    id: `course_${Date.now()}`,
    title: draft.basicInfo.title,
    category: draft.basicInfo.subject,
    description: draft.basicInfo.summary,
    image: '/default-course-cover.png', // 待实现封面上传
    difficulty: mapDifficulty(draft.preferences.entryDifficulty),
    totalWeeks: 4,
    totalLessons: 16,
    estimatedHours: parseInt(draft.basicInfo.classHours) || 12,
    author: user.name,
    authorId: user.id,
    authorName: user.name,
    visibility: CourseVisibility.DRAFT,
    enrolledCount: 0,
    viewCount: 0,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    status: 'draft',
    weeks: convertModulesToWeeks(template.modules)
  };

  return courseConfig;
}

function convertModulesToWeeks(modules: WaterfallModule[]): WeekConfig[] {
  // 将 WaterfallModule 转换为 WeekConfig
  // 每个 module 对应一周，包含 4 个 lessons
}

function convertSegmentsToBlocks(segments: LessonSegmentTemplate[]): CourseContentBlock[] {
  // 将 segment 转换为 ContentBlock
  // knowledgeCard → text/heading blocks
  // practiceCard → textarea/checkbox/upload blocks
  // resources → link blocks
}
```

### 3.2 转换映射规则

**课程类型映射**:
- pbl → 分类: "PBL项目式学习"
- standard → 分类: "标准学科课程"
- activity → 分类: "活动体验课程"
- club → 分类: "社团兴趣课程"

**难度映射**:
- easy → "初级"
- normal → "中级"
- advanced → "高级"

**内容块映射**:
- SegmentKnowledgeCard → heading + text blocks
- SegmentPracticeCard (worksheet) → textarea block
- SegmentPracticeCard (game) → radio block
- SegmentPracticeCard (homework) → textarea + upload blocks
- SegmentResource → link block

---

## 四、实施计划

### 阶段 1: 图片压缩功能 (优先级: 高)
**时间**: 1-2 天

1. 安装 browser-image-compression 依赖
2. 创建 imageCompression.ts 工具函数
3. 修改 Week2MechanicalView.tsx 上传逻辑
4. 修改 Week3AestheticsAIView.tsx 上传逻辑
5. 修改 ProjectDetailView.tsx 上传逻辑
6. 添加上传进度和错误提示
7. 测试压缩效果和性能

### 阶段 2: 数据转换层 (优先级: 高)
**时间**: 2-3 天

1. 创建 courseConverter.ts 转换工具
2. 实现 convertDraftToCourseConfig 函数
3. 实现 convertModulesToWeeks 函数
4. 实现 convertSegmentsToBlocks 函数
5. 编写单元测试验证转换正确性

### 阶段 3: 课程创建器迁移 (优先级: 中)
**时间**: 3-5 天

1. 复制课程创建器核心文件到主站
2. 调整导入路径和依赖
3. 创建 CourseCreatorView.tsx 主视图
4. 集成 CourseDraftContext 状态管理
5. 在 App.tsx 中添加路由
6. 在 Sidebar 中添加入口（仅教师角色可见）
7. 实现发布流程（调用转换函数 + 保存到主站）

### 阶段 4: 测试与优化 (优先级: 中)
**时间**: 2-3 天

1. 端到端测试课程创建流程
2. 验证数据转换正确性
3. 测试图片压缩在各种场景下的表现
4. 性能优化（压缩速度、存储效率）
5. 用户体验优化（进度提示、错误处理）

---

## 五、验证方案

### 图片压缩验证
1. 上传 5MB 原图，验证压缩到 500KB 以下
2. 检查 localStorage 使用量，确保不超限
3. 对比压缩前后图片质量
4. 测试 WebP 格式兼容性

### 课程创建验证
1. 创建 PBL 类型课程，验证转换为 4 周 16 课时结构
2. 创建 standard 类型课程，验证内容块映射正确
3. 在主站课程库中查看创建的课程
4. 进入课程详情页，验证内容渲染正确
5. 测试编辑已创建的课程

### 数据完整性验证
1. 验证所有必填字段都有默认值
2. 验证课程 ID 唯一性
3. 验证作者信息正确关联
4. 验证时间戳正确记录

---

## 六、风险与注意事项

### 技术风险
1. **浏览器兼容性**: WebP 格式在旧浏览器中可能不支持
   - 缓解: 添加格式检测，降级到 JPEG
2. **压缩性能**: 大图片压缩可能耗时较长
   - 缓解: 使用 Web Worker，显示进度条
3. **数据转换丢失**: 复杂的 WaterfallTemplate 可能无法完全映射
   - 缓解: 保留原始 draft 数据作为备份

### 用户体验风险
1. **学习成本**: 教师需要学习新的课程创建流程
   - 缓解: 提供引导教程和示例课程
2. **数据迁移**: 现有课程可能需要重新编辑
   - 缓解: 提供批量转换工具

### 数据安全
1. 图片压缩前备份原图（可选）
2. 课程发布前二次确认
3. 定期备份 localStorage 数据

---

## 七、后续优化方向

### 短期优化 (1-2 周)
1. 添加课程封面图上传功能
2. 支持批量图片上传和压缩
3. 添加课程模板库（预设常用课程结构）

### 中期优化 (1-2 月)
1. 迁移到 IndexedDB 存储（容量更大）
2. 实现课程版本管理（草稿/历史版本）
3. 添加课程协作编辑功能

### 长期优化 (3-6 月)
1. 集成云存储服务（OSS/COS）
2. 实现 CDN 加速
3. 添加课程分析和统计功能
