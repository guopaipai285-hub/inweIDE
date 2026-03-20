import React, { useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { getSystemConfig, saveSystemConfig, testQwenConnection } from '../services/configService';
import { SystemConfig } from '../types/config';

interface SystemConfigViewProps {
  onBack: () => void;
  user: User;
}

export default function SystemConfigView({ onBack, user }: SystemConfigViewProps) {
  const [config, setConfig] = useState<SystemConfig>(getSystemConfig());
  const [apiKey, setApiKey] = useState(config.qwen.apiKey);
  const [apiBase, setApiBase] = useState(config.qwen.apiBase);
  const [model, setModel] = useState(config.qwen.model);
  const [showApiKey, setShowApiKey] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // 权限检查
  if (user.role !== UserRole.ADMIN) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
          <div className="text-6xl mb-4">🚫</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">权限不足</h2>
          <p className="text-gray-600 mb-6">只有系统管理员可以访问此页面</p>
          <button
            onClick={onBack}
            className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all"
          >
            返回
          </button>
        </div>
      </div>
    );
  }

  const handleTestConnection = async () => {
    if (!apiKey.trim()) {
      setTestResult({ success: false, message: '请先输入 API Key' });
      return;
    }

    setTesting(true);
    setTestResult(null);

    const result = await testQwenConnection(apiKey, apiBase);
    setTestResult(result);
    setTesting(false);
  };

  const handleSave = () => {
    if (!apiKey.trim()) {
      setTestResult({ success: false, message: '请先输入 API Key' });
      return;
    }

    setSaving(true);
    const newConfig: SystemConfig = {
      qwen: {
        apiKey: apiKey.trim(),
        apiBase: apiBase.trim(),
        model
      },
      updatedAt: Date.now(),
      updatedBy: user.id
    };

    const success = saveSystemConfig(newConfig, user);
    setSaving(false);

    if (success) {
      setConfig(newConfig);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } else {
      setTestResult({ success: false, message: '保存失败，请重试' });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-red-50 to-pink-50 p-4">
      <div className="max-w-4xl mx-auto py-8">
        {/* 头部 */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent mb-2">
              系统配置
            </h1>
            <p className="text-gray-600">管理 FutureIDE 的 AI 服务配置</p>
          </div>
          <button
            onClick={onBack}
            className="px-6 py-3 bg-white border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
          >
            返回
          </button>
        </div>

        {/* 配置表单 */}
        <div className="bg-white rounded-2xl shadow-xl p-8 space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-gray-200">
            <div className="text-4xl">🤖</div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">通义千问 API 配置</h2>
              <p className="text-sm text-gray-600">配置通义千问多模态大模型服务</p>
            </div>
          </div>

          {/* API Key */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              API Key <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type={showApiKey ? 'text' : 'password'}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                className="w-full px-4 py-3 pr-24 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder="sk-xxxxxxxxxxxxxxxxxxxxxxxx"
              />
              <button
                type="button"
                onClick={() => setShowApiKey(!showApiKey)}
                className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-1.5 text-sm text-gray-600 hover:text-gray-800 transition-colors"
              >
                {showApiKey ? '隐藏' : '显示'}
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              在 <a href="https://dashscope.console.aliyun.com/" target="_blank" rel="noopener noreferrer" className="text-orange-600 hover:underline">阿里云百炼平台</a> 获取 API Key
            </p>
          </div>

          {/* API Base URL */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              API Base URL
            </label>
            <input
              type="text"
              value={apiBase}
              onChange={(e) => setApiBase(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              placeholder="https://dashscope.aliyuncs.com/api/v1"
            />
          </div>

          {/* 默认模型 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              默认模型
            </label>
            <select
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            >
              <option value="qwen-turbo">qwen-turbo（快速）</option>
              <option value="qwen-plus">qwen-plus（均衡）</option>
              <option value="qwen-max">qwen-max（推荐）</option>
              <option value="qwen-max-latest">qwen-max-latest（最新最强）</option>
              <option value="qwen-turbo-latest">qwen-turbo-latest（最新快速）</option>
              <option value="qwen-plus-latest">qwen-plus-latest（最新均衡）</option>
            </select>
          </div>

          {/* 测试结果 */}
          {testResult && (
            <div className={`p-4 rounded-lg ${testResult.success ? 'bg-green-50 border border-green-200 text-green-700' : 'bg-red-50 border border-red-200 text-red-700'}`}>
              {testResult.message}
            </div>
          )}

          {/* 保存成功提示 */}
          {saveSuccess && (
            <div className="p-4 rounded-lg bg-green-50 border border-green-200 text-green-700">
              ✓ 配置已保存成功
            </div>
          )}

          {/* 按钮组 */}
          <div className="flex gap-3 pt-4">
            <button
              onClick={handleTestConnection}
              disabled={testing || !apiKey.trim()}
              className="flex-1 px-6 py-3 border border-orange-500 text-orange-600 rounded-lg hover:bg-orange-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {testing ? '测试中...' : '测试连接'}
            </button>
            <button
              onClick={handleSave}
              disabled={saving || !apiKey.trim()}
              className="flex-1 px-6 py-3 bg-gradient-to-r from-orange-600 to-red-600 text-white rounded-lg hover:from-orange-700 hover:to-red-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? '保存中...' : '保存配置'}
            </button>
          </div>
        </div>

        {/* 配置信息 */}
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-700">
          <p className="font-medium mb-2">💡 配置说明：</p>
          <ul className="list-disc list-inside space-y-1">
            <li>配置保存在浏览器本地存储中</li>
            <li>建议先测试连接，确认 API Key 有效后再保存</li>
            <li>配置更新后立即生效，无需重启应用</li>
            <li>最后更新时间：{new Date(config.updatedAt).toLocaleString('zh-CN')}</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
