import { useState, useEffect } from 'react';

import { usePreferencesStore } from '../store/preferences';

const GUIDELINE_KEYS = {
  collections: 'crosscom-collections-guideline-shown',
  pwa: 'crosscom-pwa-guideline-shown',
} as const;

type GuidelineType = keyof typeof GUIDELINE_KEYS;

export const useGuideline = (type: GuidelineType) => {
  const { hintsEnabled } = usePreferencesStore();
  const [showGuideline, setShowGuideline] = useState<boolean>(false);

  useEffect(() => {
    if (!hintsEnabled) {
      setShowGuideline(false);
      return;
    }

    const hasGuidelineBeenShown = localStorage.getItem(GUIDELINE_KEYS[type]);

    if (!hasGuidelineBeenShown) {
      setShowGuideline(true);
    }
  }, [hintsEnabled, type]);

  const hideGuideline = () => {
    localStorage.setItem(GUIDELINE_KEYS[type], 'true');
    setShowGuideline(false);
  };

  const resetGuideline = () => {
    localStorage.removeItem(GUIDELINE_KEYS[type]);
    if (hintsEnabled) {
      setShowGuideline(true);
    }
  };

  return {
    showGuideline: showGuideline && hintsEnabled,
    hideGuideline,
    resetGuideline,
  };
};
