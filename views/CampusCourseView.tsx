import React from 'react';
import { ViewState } from '../types';

interface CampusCourseViewProps {
  onBack: () => void;
  setView: (view: ViewState) => void;
}

export const CampusCourseView: React.FC<CampusCourseViewProps> = ({ onBack, setView }) => {
  return (
    <div className="h-full w-full overflow-y-auto bg-[#fef9f3]">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              <span className="material-symbols-outlined">arrow_back</span>
              <span className="font-medium">返回项目库</span>
            </button>
            <div className="h-6 w-px bg-gray-300"></div>
            <h1 className="text-xl font-black text-gray-900">未来校园设计师</h1>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-white to-green-50 py-16 px-6">
        <div className="max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 px-4 py-2 rounded-full text-sm font-bold mb-6">
            <span className="material-symbols-outlined text-lg">school</span>
            <span>16 课时完整课程</span>
          </div>

          <h2 className="text-4xl md:text-5xl font-black text-gray-900 mb-6 leading-tight">
            用数字孪生<br />重新设计你的校园
          </h2>

          <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-8 leading-relaxed">
            从数字孪生到 3D 建模，从测量实践到 AI 辅助设计，<br />
            完成一次真实的"校园微更新"项目。
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl shadow-sm">
              <span className="material-symbols-outlined text-blue-600">schedule</span>
              <span className="text-sm font-semibold text-gray-700">8 周课程</span>
            </div>
            <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl shadow-sm">
              <span className="material-symbols-outlined text-green-600">groups</span>
              <span className="text-sm font-semibold text-gray-700">小组协作</span>
            </div>
            <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl shadow-sm">
              <span className="material-symbols-outlined text-purple-600">view_in_ar</span>
              <span className="text-sm font-semibold text-gray-700">3D 建模</span>
            </div>
          </div>
        </div>
      </section>

      {/* Course Overview */}
      <section className="max-w-5xl mx-auto px-6 py-12">
        <div className="bg-white rounded-3xl border-4 border-gray-900 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] p-8">
          <div className="flex items-center gap-3 mb-6">
            <span className="material-symbols-outlined text-4xl text-blue-600">info</span>
            <h3 className="text-2xl font-black text-gray-900">课程概览</h3>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                <span className="material-symbols-outlined text-green-600">check_circle</span>
                你将学会
              </h4>
              <ul className="space-y-2 text-gray-700">
                <li className="flex items-start gap-2">
                  <span className="text-green-600 mt-1">•</span>
                  <span>理解数字孪生与工程思维</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600 mt-1">•</span>
                  <span>掌握 TinkerCAD 3D 建模</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600 mt-1">•</span>
                  <span>学习测量与尺寸标注</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600 mt-1">•</span>
                  <span>使用 AI 辅助设计</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600 mt-1">•</span>
                  <span>完成真实项目发布</span>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                <span className="material-symbols-outlined text-purple-600">workspace_premium</span>
                项目成果
              </h4>
              <ul className="space-y-2 text-gray-700">
                <li className="flex items-start gap-2">
                  <span className="text-purple-600 mt-1">•</span>
                  <span>完整的 3D 校园模型</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-purple-600 mt-1">•</span>
                  <span>设计方案展板</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-purple-600 mt-1">•</span>
                  <span>项目答辩演讲</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-purple-600 mt-1">•</span>
                  <span>小组协作经验</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Learning Path */}
      <section className="max-w-6xl mx-auto px-6 py-12">
        <div className="text-center mb-12">
          <h3 className="text-3xl font-black text-gray-900 mb-4">学习路径</h3>
          <p className="text-gray-600">16 个课时，分 6 个阶段完成</p>
        </div>

        <div className="space-y-6">
          {/* Phase 1 */}
          <div className="bg-white rounded-2xl border-2 border-red-200 p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-12 h-12 bg-red-500 rounded-xl flex items-center justify-center text-white font-black text-xl">
                1
              </div>
              <div className="flex-1">
                <h4 className="text-xl font-black text-gray-900 mb-2">认知与定义</h4>
                <p className="text-gray-600 mb-3">从数字孪生到设计语言 · 2 课时</p>
                <div className="flex flex-wrap gap-2">
                  <span className="px-3 py-1 bg-red-50 text-red-700 text-xs font-bold rounded-full">TinkerCAD</span>
                  <span className="px-3 py-1 bg-red-50 text-red-700 text-xs font-bold rounded-full">案例库</span>
                </div>
              </div>
            </div>
          </div>

          {/* Phase 2 */}
          <div className="bg-white rounded-2xl border-2 border-orange-200 p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-12 h-12 bg-orange-500 rounded-xl flex items-center justify-center text-white font-black text-xl">
                2
              </div>
              <div className="flex-1">
                <h4 className="text-xl font-black text-gray-900 mb-2">测量与建模</h4>
                <p className="text-gray-600 mb-3">实地测量 + 3D 数字化 · 4 课时</p>
                <div className="flex flex-wrap gap-2">
                  <span className="px-3 py-1 bg-orange-50 text-orange-700 text-xs font-bold rounded-full">测量工具</span>
                  <span className="px-3 py-1 bg-orange-50 text-orange-700 text-xs font-bold rounded-full">3D 建模</span>
                </div>
              </div>
            </div>
          </div>

          {/* Phase 3 */}
          <div className="bg-white rounded-2xl border-2 border-yellow-200 p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-12 h-12 bg-yellow-500 rounded-xl flex items-center justify-center text-white font-black text-xl">
                3
              </div>
              <div className="flex-1">
                <h4 className="text-xl font-black text-gray-900 mb-2">设计与优化</h4>
                <p className="text-gray-600 mb-3">AI 辅助设计 + 方案迭代 · 4 课时</p>
                <div className="flex flex-wrap gap-2">
                  <span className="px-3 py-1 bg-yellow-50 text-yellow-700 text-xs font-bold rounded-full">AI 工具</span>
                  <span className="px-3 py-1 bg-yellow-50 text-yellow-700 text-xs font-bold rounded-full">设计迭代</span>
                </div>
              </div>
            </div>
          </div>

          {/* Phase 4 */}
          <div className="bg-white rounded-2xl border-2 border-green-200 p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-12 h-12 bg-green-500 rounded-xl flex items-center justify-center text-white font-black text-xl">
                4
              </div>
              <div className="flex-1">
                <h4 className="text-xl font-black text-gray-900 mb-2">制作与展示</h4>
                <p className="text-gray-600 mb-3">展板制作 + 演讲准备 · 3 课时</p>
                <div className="flex flex-wrap gap-2">
                  <span className="px-3 py-1 bg-green-50 text-green-700 text-xs font-bold rounded-full">展板设计</span>
                  <span className="px-3 py-1 bg-green-50 text-green-700 text-xs font-bold rounded-full">演讲技巧</span>
                </div>
              </div>
            </div>
          </div>

          {/* Phase 5 */}
          <div className="bg-white rounded-2xl border-2 border-blue-200 p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center text-white font-black text-xl">
                5
              </div>
              <div className="flex-1">
                <h4 className="text-xl font-black text-gray-900 mb-2">答辩与评审</h4>
                <p className="text-gray-600 mb-3">项目答辩 + 同伴评审 · 2 课时</p>
                <div className="flex flex-wrap gap-2">
                  <span className="px-3 py-1 bg-blue-50 text-blue-700 text-xs font-bold rounded-full">答辩</span>
                  <span className="px-3 py-1 bg-blue-50 text-blue-700 text-xs font-bold rounded-full">评审</span>
                </div>
              </div>
            </div>
          </div>

          {/* Phase 6 */}
          <div className="bg-white rounded-2xl border-2 border-purple-200 p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-12 h-12 bg-purple-500 rounded-xl flex items-center justify-center text-white font-black text-xl">
                6
              </div>
              <div className="flex-1">
                <h4 className="text-xl font-black text-gray-900 mb-2">发布与反思</h4>
                <p className="text-gray-600 mb-3">成果发布 + 项目复盘 · 1 课时</p>
                <div className="flex flex-wrap gap-2">
                  <span className="px-3 py-1 bg-purple-50 text-purple-700 text-xs font-bold rounded-full">发布</span>
                  <span className="px-3 py-1 bg-purple-50 text-purple-700 text-xs font-bold rounded-full">复盘</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-5xl mx-auto px-6 py-16">
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl p-8 md:p-12 text-center text-white">
          <h3 className="text-3xl font-black mb-4">准备好开始了吗？</h3>
          <p className="text-lg mb-8 opacity-90">
            完整的课程内容即将上线，敬请期待！
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={onBack}
              className="px-8 py-3 bg-white text-blue-600 font-bold rounded-full hover:bg-gray-100 transition-colors"
            >
              返回项目库
            </button>
            <button
              onClick={() => setView('dashboard')}
              className="px-8 py-3 bg-white/20 backdrop-blur-sm text-white font-bold rounded-full hover:bg-white/30 transition-colors border-2 border-white/50"
            >
              查看我的进度
            </button>
          </div>
        </div>
      </section>

      {/* Footer Note */}
      <div className="max-w-5xl mx-auto px-6 pb-12">
        <div className="bg-yellow-50 border-2 border-yellow-200 rounded-2xl p-6">
          <div className="flex items-start gap-3">
            <span className="material-symbols-outlined text-yellow-600 text-2xl">info</span>
            <div>
              <h4 className="font-bold text-gray-900 mb-2">开发说明</h4>
              <p className="text-sm text-gray-700 leading-relaxed">
                未来校园设计师课程包含 16 个完整课时，涵盖数字孪生、3D 建模、测量实践、AI 辅助设计等内容。
                完整的交互式课程界面正在开发中，将包含视频教学、实时练习、作业提交等功能。
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
