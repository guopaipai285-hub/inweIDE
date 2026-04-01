/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

const Home = lazy(() => import('@/src/pages/Home'));
const Portfolio = lazy(() => import('@/src/pages/Portfolio'));
const LessonFlow = lazy(() => import('@/src/pages/LessonFlow'));

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-background text-on-surface font-body selection:bg-primary-container selection:text-on-primary-container">
        <Suspense fallback={<AppShellFallback />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/portfolio" element={<Portfolio />} />
            <Route path="/lesson/:id" element={<LessonFlow />} />
          </Routes>
        </Suspense>
      </div>
    </Router>
  );
}

function AppShellFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="sketch-card max-w-md w-full text-center bg-white space-y-4">
        <p className="text-xs font-black tracking-[0.35em] uppercase text-primary">Loading</p>
        <h1 className="font-headline text-3xl font-black text-on-surface">可视化思维实验室</h1>
        <p className="text-on-surface-variant font-sketchy text-lg">
          正在为你准备课程内容与互动画布...
        </p>
      </div>
    </div>
  );
}
