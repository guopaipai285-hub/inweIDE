import { useEffect, useRef, useState } from 'react';
import { IDEProgressStore, IDEProjectTelemetry } from '../../../types';
import { fetchIdeProgress, saveIdeProgress } from '../../../api';
import { SyncStatus } from '../../../components/SyncStatusBadge';
import { shouldApplyRemoteIdeTelemetry } from '../../../utils/ideTelemetry';

export function useIDESync(
  userId: string,
  projectId: string,
  ideStore: IDEProgressStore,
  setIdeStore: React.Dispatch<React.SetStateAction<IDEProgressStore>>
) {
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');
  const syncReadyRef = useRef(false);
  const lastSyncHashRef = useRef('');

  const projectData = ideStore.projects[projectId];

  // 从服务器加载
  useEffect(() => {
    let cancelled = false;
    syncReadyRef.current = false;

    const loadRemoteTelemetry = async () => {
      setSyncStatus('syncing');
      try {
        const remote = await fetchIdeProgress(userId, projectId);
        if (cancelled || !remote) return;

        setIdeStore(prev => {
          const local = prev.projects[projectId];
          if (!shouldApplyRemoteIdeTelemetry(local, remote as IDEProjectTelemetry)) {
            return prev;
          }

          return {
            ...prev,
            projects: {
              ...prev.projects,
              [projectId]: remote as IDEProjectTelemetry
            }
          };
        });

        setSyncStatus('synced');
      } catch {
        if (!cancelled) {
          setSyncStatus('offline');
        }
      }

      if (!cancelled) {
        syncReadyRef.current = true;
      }
    };

    void loadRemoteTelemetry();

    return () => {
      cancelled = true;
    };
  }, [userId, projectId, setIdeStore]);

  // 防抖保存到服务器
  useEffect(() => {
    if (!syncReadyRef.current || !projectData) return;

    const hash = JSON.stringify(projectData);
    if (hash === lastSyncHashRef.current) return;
    lastSyncHashRef.current = hash;

    const timer = setTimeout(() => {
      setSyncStatus('syncing');
      saveIdeProgress(userId, projectId, projectData)
        .then(() => setSyncStatus('synced'))
        .catch(() => setSyncStatus('offline'));
    }, 2000);

    return () => clearTimeout(timer);
  }, [projectData, userId, projectId]);

  return { syncStatus };
}
