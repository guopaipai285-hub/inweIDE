import React from 'react';
import { Project } from '../../../types';
import { SyncStatusBadge, SyncStatus } from '../../../components/SyncStatusBadge';

interface ProjectHeaderProps {
  project: Project;
  onBack: () => void;
  syncStatus: SyncStatus;
}

export const ProjectHeader = React.memo<ProjectHeaderProps>(({
  project,
  onBack,
  syncStatus
}) => {
  return (
    <div className="bg-white border-b border-slate-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onBack}
            className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors"
          >
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <div>
            <h1 className="text-xl font-black text-gray-900">{project.title}</h1>
            <p className="text-sm text-gray-500 mt-0.5">{project.category}</p>
          </div>
        </div>
        <SyncStatusBadge status={syncStatus} />
      </div>
    </div>
  );
});

ProjectHeader.displayName = 'ProjectHeader';
