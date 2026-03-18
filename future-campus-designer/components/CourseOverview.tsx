import React, { useState } from 'react';

export const CourseOverview: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [openStandards, setOpenStandards] = useState({
    info: false,
    labor: false,
  });

  const toggleStandard = (key: 'info' | 'labor') => {
    setOpenStandards((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mb-12">
      <div className="bg-white rounded-3xl border-4 border-steam-dark shadow-cartoon overflow-hidden transition-all duration-300">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-full flex items-center justify-between p-6 hover:bg-gray-50 transition-colors text-left"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-steam-dark text-white flex items-center justify-center border-2 border-steam-dark shadow-sm">
              <span className="material-icons-round text-2xl">menu_book</span>
            </div>
            <div>
              <h2 className="font-display font-bold text-xl md:text-2xl text-steam-dark">课程综述与标准对标</h2>
              <p className="text-sm text-gray-500 font-medium mt-1">16 课时 · 数字孪生 · AI 生成式设计 · 增材制造</p>
            </div>
          </div>
          <div className={`w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center transition-transform duration-300 ${isOpen ? 'rotate-180 bg-steam-blue/10 text-steam-blue' : 'text-gray-400'}`}>
            <span className="material-icons-round text-2xl">expand_more</span>
          </div>
        </button>

        <div className={`transition-all duration-500 ease-in-out overflow-hidden ${isOpen ? 'max-h-[2400px] opacity-100' : 'max-h-0 opacity-0'}`}>
          <div className="p-6 md:p-8 border-t-2 border-gray-100 space-y-8 bg-paper-bg/30">
            {/* Top Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h3 className="font-bold text-steam-dark flex items-center gap-2">
                  <span className="material-icons-round text-steam-red">info</span>
                  课程基本信息
                </h3>
                <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-2 text-sm text-gray-600 shadow-sm">
                  <p><strong className="text-steam-dark">时长：</strong>16 课时（45 分钟/课时）</p>
                  <p><strong className="text-steam-dark">主题：</strong>“校园微更新”——真实场景数字化改造</p>
                  <p><strong className="text-steam-dark">核心理念：</strong>数字孪生 + AI 生成式设计 + 增材制造 + 大思政</p>
                  <p><strong className="text-steam-dark">学习方式：</strong>测绘—建模—找问题—改方案—做模型—展示</p>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="font-bold text-steam-dark flex items-center gap-2">
                  <span className="material-icons-round text-steam-blue">hub</span>
                  适用对象与软件分流
                </h3>
                <div className="bg-white rounded-xl border border-gray-200 p-4 text-sm text-gray-600 shadow-sm space-y-2">
                  <p><strong className="text-steam-dark">小学高年级：</strong>TinkerCAD（积木式/直观建模）</p>
                  <p><strong className="text-steam-dark">初中/高中：</strong>TinkerCAD（体块堆砌/减法建模，更易上手）</p>
                  <p><strong className="text-steam-dark">产出形式：</strong>数字模型 + 3D 打印实体沙盘</p>
                  <p><strong className="text-steam-dark">审美主线：</strong>社会派 / 学院派 / 设计（大）院派</p>
                </div>
              </div>
            </div>

            <div>
              <h3 className="font-bold text-steam-dark flex items-center gap-2 mb-4">
                <span className="material-icons-round text-steam-red">architecture</span>
                补充案例：建筑—人—环境关系
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
                  <h4 className="font-bold text-steam-dark text-sm mb-2">上海愚园路公共市集微更新</h4>
                  <p className="text-xs text-gray-600 leading-relaxed">用于理解“街区更新与真实使用者需求”的关系，作为三大流派之外的补充观察样本。</p>
                </div>
                <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
                  <h4 className="font-bold text-steam-dark text-sm mb-2">崇明东滩湿地</h4>
                  <p className="text-xs text-gray-600 leading-relaxed">用于理解“建筑和自然环境会互相影响”，强调设计不能脱离场地与生态条件。</p>
                </div>
                <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
                  <h4 className="font-bold text-steam-dark text-sm mb-2">茶岸精品民宿（雅安）</h4>
                  <p className="text-xs text-gray-600 leading-relaxed">用于理解“空间组织与景观体验”的关系，辅助学生建立“建筑服务于人”的判断。</p>
                </div>
              </div>
            </div>

            {/* Standards Section */}
            <div>
              <h3 className="font-bold text-steam-dark flex items-center gap-2 mb-4">
                <span className="material-icons-round text-steam-blue">verified</span>
                上海市课程标准对标（核心素养）
              </h3>
              <div className="space-y-3">
                <StandardItem
                  title="信息科技（2022 版）"
                  summary="数字化学习与创新 · 计算思维"
                  hint="对标提示：点击展开查看知识点"
                  open={openStandards.info}
                  onToggle={() => toggleStandard('info')}
                  points={[
                    '数字化学习与创新：通过“真实场景建模—AI 重绘—检查模型”走完整个数字化设计流程。',
                    '计算思维：理解布尔运算、减法建模逻辑，在 TinkerCAD 中完成建模。'
                  ]}
                />
                <StandardItem
                  title="劳动技术 / 综合实践"
                  summary="技术体验 · 工程思维"
                  hint="对标提示：点击展开查看知识点"
                  open={openStandards.labor}
                  onToggle={() => toggleStandard('labor')}
                  points={[
                    '技术体验：掌握 3D 打印切片、设备操作及后处理（打磨/上色）。',
                    '工程思维：检查 AI 设计能不能做出来（重力/结构/尺寸），把想法变成能打印的模型。'
                  ]}
                />
              </div>
            </div>

            {/* Ideology Section */}
            <div>
              <h3 className="font-bold text-steam-dark flex items-center gap-2 mb-4">
                <span className="material-icons-round text-steam-yellow">volunteer_activism</span>
                “大思政”融合点
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <IdeologyItem
                  icon="fact_check"
                  title="实事求是"
                  desc="精准测绘还原校园原貌，强调数据真实性"
                  color="bg-blue-50 text-blue-600 border-blue-100"
                />
                <IdeologyItem
                  icon="public"
                  title="科技报国"
                  desc="接触工业软件，夯实“智造强国”基础"
                  color="bg-green-50 text-green-600 border-green-100"
                />
                <IdeologyItem
                  icon="groups"
                  title="集体智慧"
                  desc="在集思广益中整合意见，服务集体利益"
                  color="bg-orange-50 text-orange-600 border-orange-100"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const StandardItem = ({ title, summary, hint, open, onToggle, points }: any) => (
  <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
    <button
      onClick={onToggle}
      className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-gray-50 transition-colors"
    >
      <div>
        <div className="font-bold text-steam-dark">{title}</div>
        <div className="text-xs text-gray-500 mt-1">{summary}</div>
        <div className="text-xs text-steam-blue font-semibold mt-1">{hint}</div>
      </div>
      <span className={`material-icons-round text-xl transition-transform ${open ? 'rotate-180 text-steam-blue' : 'text-gray-400'}`}>
        expand_more
      </span>
    </button>
    <div className={`transition-all duration-300 ease-in-out ${open ? 'max-h-[400px] opacity-100' : 'max-h-0 opacity-0'} overflow-hidden`}>
      <div className="px-5 pb-4 text-sm text-gray-600 space-y-2">
        {points.map((point: string, idx: number) => (
          <p key={idx}>• {point}</p>
        ))}
      </div>
    </div>
  </div>
);

const IdeologyItem = ({ icon, title, desc, color }: any) => (
  <div className={`p-4 rounded-xl border ${color} flex flex-col items-center text-center transition-transform hover:-translate-y-1`}>
    <span className="material-icons-round text-3xl mb-2">{icon}</span>
    <h4 className="font-bold text-sm mb-1">{title}</h4>
    <p className="text-xs opacity-80">{desc}</p>
  </div>
);
