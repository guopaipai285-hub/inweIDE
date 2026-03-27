import React, { useState, useEffect } from 'react';
import { User, UserRole } from '../types';
import { loadConfigFromBackend, saveSystemConfig, testQwenConnection } from '../services/configService';

function getApiBase() {
  if (import.meta.env.VITE_API_URL) return import.meta.env.VITE_API_URL as string;
  if (typeof window !== 'undefined' && !window.location.hostname.includes('localhost')) return '';
  return 'http://localhost:8000';
}

interface SystemConfigViewProps {
  onBack: () => void;
  user: User;
}

export default function SystemConfigView({ onBack, user }: SystemConfigViewProps) {
  const [apiKey, setApiKey] = useState('');
  const [apiBase, setApiBase] = useState('https://dashscope.aliyuncs.com/api/v1');
  const [model, setModel] = useState('qwen-max');
  const [showApiKey, setShowApiKey] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [loading, setLoading] = useState(true);

  // 豆包配置
  const [doubaoApiKey, setDoubaoApiKey] = useState('');
  const [doubaoModel, setDoubaoModel] = useState('doubao-seedream-5-0-260128');
  const [doubaoSize, setDoubaoSize] = useState('1920x1920');
  const [showDoubaoKey, setShowDoubaoKey] = useState(false);
  const [doubaoSaving, setDoubaoSaving] = useState(false);
  const [doubaoSaveSuccess, setDoubaoSaveSuccess] = useState(false);

  // 修改密码
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwdChanging, setPwdChanging] = useState(false);
  const [pwdResult, setPwdResult] = useState<{ success: boolean; message: string } | null>(null);

  // 生图额度配置
  const [quotaStudent, setQuotaStudent] = useState(3);
  const [quotaTeacher, setQuotaTeacher] = useState(10);
  const [quotaAdmin, setQuotaAdmin] = useState(-1);
  const [maxRoundsPerChat, setMaxRoundsPerChat] = useState(3);
  const [quotaSaving, setQuotaSaving] = useState(false);
  const [quotaSaveSuccess, setQuotaSaveSuccess] = useState(false);

  // 从后端加载配置
  useEffect(() => {
    const base = getApiBase();
    const token = localStorage.getItem('futureide_auth_token');
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    // 加载千问配置
    loadConfigFromBackend().then((config) => {
      if (config) {
        setApiKey(config.apiKey || '');
        setApiBase(config.apiBase || 'https://dashscope.aliyuncs.com/api/v1');
        setModel(config.model || 'qwen-max');
      }
      setLoading(false);
    });

    // 加载豆包配置
    fetch(`${base}/api/system-config/doubao/full`, { headers })
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (data) {
          setDoubaoApiKey(data.apiKey || '');
          setDoubaoModel(data.model || 'doubao-seedream-5-0-260128');
          setDoubaoSize(data.size || '1920x1920');
        }
      })
      .catch(() => {});

    // 加载生图额度
    fetch(`${base}/api/system-config/image-quota`, { headers })
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (data) {
          setQuotaStudent(data.student ?? 3);
          setQuotaTeacher(data.teacher ?? 10);
          setQuotaAdmin(data.admin ?? -1);
          setMaxRoundsPerChat(data.maxRoundsPerChat ?? 3);
        }
      })
      .catch(() => {});
  }, []);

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

    const result = await testQwenConnection(apiKey, apiBase, model);
    setTestResult(result);
    setTesting(false);
  };

  const handleSave = async () => {
    if (!apiKey.trim()) {
      setTestResult({ success: false, message: '请先输入 API Key' });
      return;
    }

    setSaving(true);
    const success = await saveSystemConfig(
      { apiKey: apiKey.trim(), apiBase: apiBase.trim(), model },
      user,
    );
    setSaving(false);

    if (success) {
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } else {
      setTestResult({ success: false, message: '保存失败，请重试' });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-red-50 to-pink-50 flex items-center justify-center">
        <p className="text-gray-500">加载配置中...</p>
      </div>
    );
  }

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
              配置已保存到服务器数据库，所有用户共享此配置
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
          <p className="font-medium mb-2">配置说明：</p>
          <ul className="list-disc list-inside space-y-1">
            <li>配置保存在服务器数据库中，管理员配置一次即可全平台生效</li>
            <li>所有登录用户共享此 AI 配置，无需单独设置</li>
            <li>建议先测试连接，确认 API Key 有效后再保存</li>
            <li>配置更新后立即生效，无需重启应用</li>
          </ul>
        </div>

        {/* ─── 豆包图片生成配置 ─── */}
        <div className="mt-8 bg-white rounded-2xl shadow-xl p-8 space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-gray-200">
            <div className="text-4xl">🎨</div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">豆包图片生成配置</h2>
              <p className="text-sm text-gray-600">配置火山引擎豆包 Seedream 文生图服务</p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              API Key <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type={showDoubaoKey ? 'text' : 'password'}
                value={doubaoApiKey}
                onChange={(e) => setDoubaoApiKey(e.target.value)}
                className="w-full px-4 py-3 pr-24 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="火山引擎 API Key"
              />
              <button
                type="button"
                onClick={() => setShowDoubaoKey(!showDoubaoKey)}
                className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-1.5 text-sm text-gray-600 hover:text-gray-800 transition-colors"
              >
                {showDoubaoKey ? '隐藏' : '显示'}
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              在 <a href="https://console.volcengine.com/ark" target="_blank" rel="noopener noreferrer" className="text-purple-600 hover:underline">火山方舟控制台</a> 获取 API Key
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">模型</label>
              <input
                type="text"
                value={doubaoModel}
                onChange={(e) => setDoubaoModel(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">默认尺寸</label>
              <select
                value={doubaoSize}
                onChange={(e) => setDoubaoSize(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                <option value="1920x1920">1920x1920（1:1 方形）</option>
                <option value="2560x1440">2560x1440（16:9 宽屏）</option>
                <option value="1440x2560">1440x2560（9:16 竖屏）</option>
                <option value="2K">2K（2048x2048）</option>
              </select>
            </div>
          </div>

          {doubaoSaveSuccess && (
            <div className="p-4 rounded-lg bg-green-50 border border-green-200 text-green-700">
              豆包配置已保存
            </div>
          )}

          <button
            onClick={async () => {
              if (!doubaoApiKey.trim()) return;
              setDoubaoSaving(true);
              try {
                const base = getApiBase();
                const token = localStorage.getItem('futureide_auth_token');
                const headers: Record<string, string> = { 'Content-Type': 'application/json' };
                if (token) headers['Authorization'] = `Bearer ${token}`;
                const r = await fetch(`${base}/api/system-config/doubao`, {
                  method: 'PUT', headers,
                  body: JSON.stringify({ apiKey: doubaoApiKey.trim(), model: doubaoModel, size: doubaoSize }),
                });
                if (r.ok) {
                  setDoubaoSaveSuccess(true);
                  setTimeout(() => setDoubaoSaveSuccess(false), 3000);
                }
              } finally { setDoubaoSaving(false); }
            }}
            disabled={doubaoSaving || !doubaoApiKey.trim()}
            className="w-full px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {doubaoSaving ? '保存中...' : '保存豆包配置'}
          </button>
        </div>

        {/* ─── 生图额度配置 ─── */}
        <div className="mt-8 bg-white rounded-2xl shadow-xl p-8 space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-gray-200">
            <div className="text-4xl">📊</div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">生图额度管理</h2>
              <p className="text-sm text-gray-600">按角色设置每人每天可生成的图片数量（-1 = 不限）</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">学生（张/天）</label>
              <input
                type="number"
                value={quotaStudent}
                onChange={(e) => setQuotaStudent(Number(e.target.value))}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                min={-1}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">教师（张/天）</label>
              <input
                type="number"
                value={quotaTeacher}
                onChange={(e) => setQuotaTeacher(Number(e.target.value))}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                min={-1}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">管理员（张/天）</label>
              <input
                type="number"
                value={quotaAdmin}
                onChange={(e) => setQuotaAdmin(Number(e.target.value))}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                min={-1}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">每次对话生图轮数</label>
              <input
                type="number"
                value={maxRoundsPerChat}
                onChange={(e) => setMaxRoundsPerChat(Number(e.target.value))}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                min={1}
                max={10}
              />
            </div>
          </div>

          <p className="text-xs text-gray-500">
            单价约 ¥0.25/张。学生 3 张/天 × 100 人 = 最多 ¥75/天。每日额度设为 -1 表示不限制。每次对话轮数限制生图对话框中单次任务的迭代次数（不满意可以微调再生成）。
          </p>

          {quotaSaveSuccess && (
            <div className="p-4 rounded-lg bg-green-50 border border-green-200 text-green-700">
              额度配置已保存
            </div>
          )}

          <button
            onClick={async () => {
              setQuotaSaving(true);
              try {
                const base = getApiBase();
                const token = localStorage.getItem('futureide_auth_token');
                const headers: Record<string, string> = { 'Content-Type': 'application/json' };
                if (token) headers['Authorization'] = `Bearer ${token}`;
                const r = await fetch(`${base}/api/system-config/image-quota`, {
                  method: 'PUT', headers,
                  body: JSON.stringify({ student: quotaStudent, teacher: quotaTeacher, admin: quotaAdmin, maxRoundsPerChat }),
                });
                if (r.ok) {
                  setQuotaSaveSuccess(true);
                  setTimeout(() => setQuotaSaveSuccess(false), 3000);
                }
              } finally { setQuotaSaving(false); }
            }}
            disabled={quotaSaving}
            className="w-full px-6 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-lg hover:from-blue-700 hover:to-cyan-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {quotaSaving ? '保存中...' : '保存额度配置'}
          </button>
        </div>

        {/* ─── 修改管理员密码 ─── */}
        <div className="mt-8 bg-white rounded-2xl shadow-xl p-8 space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-gray-200">
            <div className="text-4xl">🔒</div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">修改管理员密码</h2>
              <p className="text-sm text-gray-600">修改当前管理员账号的登录密码</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">原密码</label>
              <input
                type="password"
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder="输入当前密码"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">新密码</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder="至少 6 位"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">确认新密码</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder="再次输入新密码"
              />
            </div>
          </div>

          {pwdResult && (
            <div className={`p-4 rounded-lg ${pwdResult.success ? 'bg-green-50 border border-green-200 text-green-700' : 'bg-red-50 border border-red-200 text-red-700'}`}>
              {pwdResult.message}
            </div>
          )}

          <button
            onClick={async () => {
              if (!oldPassword || !newPassword || !confirmPassword) {
                setPwdResult({ success: false, message: '请填写所有密码字段' });
                return;
              }
              if (newPassword !== confirmPassword) {
                setPwdResult({ success: false, message: '两次输入的新密码不一致' });
                return;
              }
              if (newPassword.length < 6) {
                setPwdResult({ success: false, message: '新密码至少 6 位' });
                return;
              }
              setPwdChanging(true);
              setPwdResult(null);
              try {
                const base = getApiBase();
                const token = localStorage.getItem('futureide_auth_token');
                const headers: Record<string, string> = { 'Content-Type': 'application/json' };
                if (token) headers['Authorization'] = `Bearer ${token}`;
                const r = await fetch(`${base}/api/auth/change-password`, {
                  method: 'POST', headers,
                  body: JSON.stringify({ oldPassword, newPassword }),
                });
                const data = await r.json();
                if (r.ok && data.success) {
                  setPwdResult({ success: true, message: '密码修改成功' });
                  setOldPassword('');
                  setNewPassword('');
                  setConfirmPassword('');
                } else {
                  setPwdResult({ success: false, message: data.message || '密码修改失败' });
                }
              } catch {
                setPwdResult({ success: false, message: '网络错误，请重试' });
              } finally {
                setPwdChanging(false);
              }
            }}
            disabled={pwdChanging}
            className="w-full px-6 py-3 bg-gradient-to-r from-orange-600 to-red-600 text-white rounded-lg hover:from-orange-700 hover:to-red-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {pwdChanging ? '修改中...' : '修改密码'}
          </button>
        </div>
      </div>
    </div>
  );
}
