import React from 'react';

export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'offline';

export const SyncStatusBadge = React.memo<{
  status: SyncStatus;
  label?: string;
  compact?: boolean;
}>(({ status, label = '同步状态', compact = false }) => {
  const config: Record<SyncStatus, { dot: string; text: string; bg: string; border: string; icon: string }> = {
    idle: {
      dot: 'bg-slate-400',
      text: '待同步',
      bg: 'bg-white/85',
      border: 'border-slate-200',
      icon: 'schedule',
    },
    syncing: {
      dot: 'bg-blue-500',
      text: '同步中',
      bg: 'bg-blue-50/90',
      border: 'border-blue-200',
      icon: 'sync',
    },
    synced: {
      dot: 'bg-emerald-500',
      text: '已同步',
      bg: 'bg-emerald-50/90',
      border: 'border-emerald-200',
      icon: 'cloud_done',
    },
    offline: {
      dot: 'bg-amber-500',
      text: '离线缓存',
      bg: 'bg-amber-50/90',
      border: 'border-amber-200',
      icon: 'cloud_off',
    },
  };

  const item = config[status];

  return (
    <div className={`inline-flex items-center gap-2 rounded-full border px-3 ${compact ? 'py-1.5' : 'py-2'} ${item.bg} ${item.border}`}>
      <span className={`inline-block size-2 rounded-full ${item.dot}`} />
      <span className={`material-symbols-outlined ${compact ? 'text-[16px]' : 'text-[18px]'} text-slate-600`}>{item.icon}</span>
      <span className={`font-black text-slate-700 ${compact ? 'text-[11px]' : 'text-xs'}`}>{label}：{item.text}</span>
    </div>
  );
});

SyncStatusBadge.displayName = 'SyncStatusBadge';
