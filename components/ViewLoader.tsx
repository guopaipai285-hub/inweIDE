import React from 'react';

export const ViewLoader: React.FC = () => (
  <div className="flex items-center justify-center h-full w-full bg-background-light">
    <div className="text-center">
      <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent"></div>
      <p className="mt-4 text-slate-600">加载中...</p>
    </div>
  </div>
);
