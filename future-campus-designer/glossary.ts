export interface GlossaryEntry {
  term: string;
  definition: string;
  category: '认知基础' | '建模与测绘' | 'AI设计' | '制造与展示';
}

export const GLOSSARY_ENTRIES: GlossaryEntry[] = [
  { term: '数字孪生', definition: '先在电脑里做一个和真实场景对应的模型，再用真实数据去检查和更新它。', category: '认知基础' },
  { term: '数据闭环', definition: '采集数据、分析问题、改方案、再回到现场验证，形成反复改进的循环。', category: '认知基础' },
  { term: '社会派', definition: '更强调城市地标、效率和公共形象的一种建筑风格倾向。', category: '认知基础' },
  { term: '学院派', definition: '更强调文脉、材料表达和场地文化记忆的一种建筑风格倾向。', category: '认知基础' },
  { term: '设计院派', definition: '更强调规范性、公共属性和整体秩序的一种建筑实践路线。', category: '认知基础' },
  { term: '文脉', definition: '一个地方长期形成的文化线索和空间记忆。', category: '认知基础' },
  { term: '场所精神', definition: '一个地点独有的气质和体验，通常由自然、历史和人的活动共同形成。', category: '认知基础' },
  { term: '建筑—人—环境', definition: '看建筑时要同时考虑空间、使用者和生态环境三者的关系。', category: '认知基础' },

  { term: '比例尺', definition: '图纸尺寸和真实尺寸之间的换算关系。', category: '建模与测绘' },
  { term: '逆向工程', definition: '从真实对象出发，先测量和拆解，再还原成数字模型。', category: '建模与测绘' },
  { term: '工程制图', definition: '把测量数据变成可读可用的图纸，方便建模和施工沟通。', category: '建模与测绘' },
  { term: '测绘', definition: '到现场测量、记录和拍摄，为后续建模提供可靠数据。', category: '建模与测绘' },
  { term: '正立面', definition: '与建筑立面基本平行、视角较正的拍摄或观察方式。', category: '建模与测绘' },
  { term: '体块堆砌', definition: '用基础几何体快速搭出建筑大体形状的建模方法。', category: '建模与测绘' },
  { term: '减法建模', definition: '先做大实体，再通过挖空和切除得到空间与开洞。', category: '建模与测绘' },
  { term: '阵列思维', definition: '先做一个标准单元，再复制成一排或一组，提升建模效率。', category: '建模与测绘' },
  { term: '阵列', definition: '把同一个构件按间距重复复制，常用于窗洞、柱子等重复元素。', category: '建模与测绘' },
  { term: '布尔运算', definition: '在建模里做相加、相减、相交，用来合并或切割几何体。', category: '建模与测绘' },
  { term: '取整', definition: '把测量值调整到更易施工和建模的标准数值。', category: '建模与测绘' },
  { term: '模数', definition: '设计中常用的统一尺寸单位，便于标准化和快速组合。', category: '建模与测绘' },
  { term: 'LOD 200', definition: '强调体量和主要空间关系正确，不追求很细的构件细节。', category: '建模与测绘' },
  { term: '贴图', definition: '把图片或材质贴到模型表面，让模型更接近真实外观。', category: '建模与测绘' },
  { term: '人机工程', definition: '按照人的身高、动作和使用习惯来检查空间是否舒服好用。', category: '建模与测绘' },
  { term: '无障碍通行', definition: '让不同年龄和行动能力的人都能安全、方便使用空间。', category: '建模与测绘' },

  { term: '提示词', definition: '你给 AI 的文字指令，决定它生成内容的方向和质量。', category: 'AI设计' },
  { term: 'Prompt', definition: '提示词的英文叫法。', category: 'AI设计' },
  { term: '图生图', definition: '用一张已有图片作为基础，让 AI 在其上生成新方案。', category: 'AI设计' },
  { term: '垫图', definition: '先放入现状图作为底图，再在其基础上生成或修改方案。', category: 'AI设计' },
  { term: '痛点', definition: '使用者在真实场景中反复遇到的不方便问题。', category: 'AI设计' },
  { term: 'AI 幻觉', definition: 'AI 生成了看起来合理但实际无法建造或不符合物理规则的内容。', category: 'AI设计' },
  { term: '可行性检查', definition: '检查方案是不是能建、能做、能维护，而不只是看起来好看。', category: 'AI设计' },
  { term: '迭代', definition: '一轮一轮地修改方案，每次都根据反馈变得更好。', category: 'AI设计' },

  { term: 'STL', definition: '3D 模型常用导出格式，通常用于进入切片软件。', category: '制造与展示' },
  { term: 'G-code', definition: '打印机执行的路径指令文件，告诉机器怎么一层层打印。', category: '制造与展示' },
  { term: '切片', definition: '把 3D 模型按层分解，生成打印路径与参数。', category: '制造与展示' },
  { term: '层高', definition: '每一层打印的厚度，影响打印速度和表面细腻程度。', category: '制造与展示' },
  { term: '填充率', definition: '模型内部填充的密度，影响强度、耗材和时间。', category: '制造与展示' },
  { term: '支撑', definition: '打印悬空结构时临时添加的辅助结构，打印后再拆除。', category: '制造与展示' },
  { term: '水密性', definition: '模型是封闭实体、没有破洞，能被正确切片打印。', category: '制造与展示' },
  { term: '后处理', definition: '打印后进行拆支撑、打磨、上色、组装等工序。', category: '制造与展示' },
  { term: '干扫', definition: '一种上色技法，用少量颜料轻扫凸起位置做出质感。', category: '制造与展示' },
  { term: '渍洗', definition: '一种上色技法，用稀释颜料加强缝隙阴影和层次。', category: '制造与展示' },
];

export const GLOSSARY_MAP = Object.fromEntries(GLOSSARY_ENTRIES.map((entry) => [entry.term, entry])) as Record<
  string,
  GlossaryEntry
>;

export const GLOSSARY_TERMS_BY_LENGTH = [...GLOSSARY_ENTRIES]
  .map((entry) => entry.term)
  .sort((a, b) => b.length - a.length);

export type SoloLevelKey = 'pre' | 'uni' | 'multi' | 'rel' | 'ext';

export interface SoloLevelResult {
  level: SoloLevelKey;
  label: string;
  summary: string;
  recognizedTerms: string[];
}

export interface SoloProgress {
  totalSubmissions: number;
  termFrequency: Record<string, number>;
  levelFrequency: Record<SoloLevelKey, number>;
}

const RELATION_WORDS = ['因为', '所以', '因此', '先', '再', '然后', '最后', '同时', '并且', '如果', '那么'];
const TRANSFER_WORDS = ['换到', '迁移', '另一个场景', '在我们学校', '下次项目', '不同地点'];

const uniq = (items: string[]) => [...new Set(items)];

export function extractGlossaryTerms(text: string): string[] {
  if (!text.trim()) return [];
  const hits = GLOSSARY_ENTRIES.filter((entry) => text.includes(entry.term)).map((entry) => entry.term);
  return uniq(hits);
}

function countKeywordHits(text: string, keywords: string[]) {
  return keywords.filter((word) => text.includes(word)).length;
}

export function evaluateSoloLevel(text: string): SoloLevelResult {
  const normalized = text.trim();
  const recognizedTerms = extractGlossaryTerms(normalized);
  const relationHits = countKeywordHits(normalized, RELATION_WORDS);
  const transferHits = countKeywordHits(normalized, TRANSFER_WORDS);

  if (recognizedTerms.length === 0) {
    return {
      level: 'pre',
      label: 'SOLO-前结构',
      summary: '还没有用到关键术语，建议先用词汇表里的词来描述问题。',
      recognizedTerms,
    };
  }

  if (recognizedTerms.length === 1) {
    return {
      level: 'uni',
      label: 'SOLO-单点结构',
      summary: '已能正确使用 1 个关键术语，下一步可以把两个术语连起来解释。',
      recognizedTerms,
    };
  }

  if (relationHits === 0) {
    return {
      level: 'multi',
      label: 'SOLO-多点结构',
      summary: '已使用多个术语，但术语之间的因果关系还不够明确。',
      recognizedTerms,
    };
  }

  if (recognizedTerms.length >= 3 && relationHits >= 2 && transferHits >= 1) {
    return {
      level: 'ext',
      label: 'SOLO-扩展抽象',
      summary: '不仅能关联术语，还能迁移到新场景，说明理解已具备扩展能力。',
      recognizedTerms,
    };
  }

  return {
    level: 'rel',
    label: 'SOLO-关联结构',
    summary: '能把多个术语和因果关系说清楚，说明已形成较完整理解。',
    recognizedTerms,
  };
}

const EMPTY_PROGRESS: SoloProgress = {
  totalSubmissions: 0,
  termFrequency: {},
  levelFrequency: {
    pre: 0,
    uni: 0,
    multi: 0,
    rel: 0,
    ext: 0,
  },
};

export function getDefaultSoloProgress(): SoloProgress {
  return JSON.parse(JSON.stringify(EMPTY_PROGRESS)) as SoloProgress;
}

export function updateSoloProgress(progress: SoloProgress, result: SoloLevelResult): SoloProgress {
  const next = getDefaultSoloProgress();
  next.totalSubmissions = progress.totalSubmissions + 1;
  next.termFrequency = { ...progress.termFrequency };
  next.levelFrequency = { ...progress.levelFrequency };
  next.levelFrequency[result.level] = (next.levelFrequency[result.level] ?? 0) + 1;

  result.recognizedTerms.forEach((term) => {
    next.termFrequency[term] = (next.termFrequency[term] ?? 0) + 1;
  });

  return next;
}

export function evaluateOverallSolo(progress: SoloProgress): { level: SoloLevelKey; label: string; summary: string } {
  const uniqueTerms = Object.keys(progress.termFrequency).length;
  const relationalOrHigher = (progress.levelFrequency.rel ?? 0) + (progress.levelFrequency.ext ?? 0);
  const extendedCount = progress.levelFrequency.ext ?? 0;

  if (extendedCount >= 2 || (uniqueTerms >= 12 && relationalOrHigher >= 4)) {
    return {
      level: 'ext',
      label: '全平台 SOLO：扩展抽象',
      summary: '你已经能稳定迁移术语到新问题场景。',
    };
  }

  if (relationalOrHigher >= 3 || uniqueTerms >= 8) {
    return {
      level: 'rel',
      label: '全平台 SOLO：关联结构',
      summary: '你已经能经常把术语和因果关系说清楚。',
    };
  }

  if ((progress.levelFrequency.multi ?? 0) >= 3 || uniqueTerms >= 4) {
    return {
      level: 'multi',
      label: '全平台 SOLO：多点结构',
      summary: '你能稳定使用多个术语，下一步是加强“因为-所以”关系。',
    };
  }

  if ((progress.levelFrequency.uni ?? 0) >= 1 || uniqueTerms >= 1) {
    return {
      level: 'uni',
      label: '全平台 SOLO：单点结构',
      summary: '你已经开始使用关键术语，继续把术语串联起来。',
    };
  }

  return {
    level: 'pre',
    label: '全平台 SOLO：前结构',
    summary: '先从词汇表挑 1-2 个词，放进你的回答里。',
  };
}
