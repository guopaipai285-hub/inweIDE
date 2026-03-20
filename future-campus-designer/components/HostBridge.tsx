import React, { createContext, useCallback, useContext, useMemo } from 'react';

export type CourseLinkKind = 'external' | 'ide';

export interface CourseLinkPayload {
  href: string;
  title?: string;
  kind: CourseLinkKind;
}

export interface CourseSavePayload {
  key: string;
  value: string;
  reason?: string;
}

export interface CourseUnlockPayload {
  term: string;
}

export interface CourseHostBridge {
  getPersistedState?: (key: string) => string | null;
  setPersistedState?: (payload: CourseSavePayload) => void;
  removePersistedState?: (key: string) => void;
  onOpenLink?: (payload: CourseLinkPayload) => void;
  onUnlockTerm?: (payload: CourseUnlockPayload) => void;
  onExportLocalData?: () => void;
}

const EMPTY_BRIDGE: CourseHostBridge = {};

const CourseHostBridgeContext = createContext<CourseHostBridge>(EMPTY_BRIDGE);

export interface CourseHostBridgeProviderProps {
  bridge?: CourseHostBridge;
  children: React.ReactNode;
}

export const CourseHostBridgeProvider: React.FC<CourseHostBridgeProviderProps> = ({ bridge, children }) => {
  const value = useMemo(() => bridge ?? EMPTY_BRIDGE, [bridge]);
  return <CourseHostBridgeContext.Provider value={value}>{children}</CourseHostBridgeContext.Provider>;
};

export const useCourseHostBridge = () => useContext(CourseHostBridgeContext);

export function useCoursePersistence() {
  const bridge = useCourseHostBridge();

  const getItem = useCallback(
    (key: string) => {
      if (bridge.getPersistedState) return bridge.getPersistedState(key);
      if (typeof window === 'undefined') return null;
      try {
        return window.localStorage.getItem(key);
      } catch {
        return null;
      }
    },
    [bridge],
  );

  const setItem = useCallback(
    (key: string, value: string, reason?: string) => {
      if (bridge.setPersistedState) {
        bridge.setPersistedState({ key, value, reason });
        return;
      }
      if (typeof window === 'undefined') return;
      try {
        window.localStorage.setItem(key, value);
      } catch {
        // no-op
      }
    },
    [bridge],
  );

  const removeItem = useCallback(
    (key: string) => {
      if (bridge.removePersistedState) {
        bridge.removePersistedState(key);
        return;
      }
      if (typeof window === 'undefined') return;
      try {
        window.localStorage.removeItem(key);
      } catch {
        // no-op
      }
    },
    [bridge],
  );

  return { getItem, setItem, removeItem };
}
