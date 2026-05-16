import { useCallback } from 'react';
import { useMMKVObject } from 'react-native-mmkv';

export const SAVED_SEARCHES = 'SAVED_SEARCHES';
const MAX_SAVED_SEARCHES = 12;

export default function useSavedSearches() {
  const [savedSearches = [], setSavedSearches] =
    useMMKVObject<string[]>(SAVED_SEARCHES);

  // Functional setter reads MMKV at call time, avoiding stale closures
  // when callers invoke add/remove in rapid succession.
  const addSearch = useCallback(
    (term: string) => {
      const trimmed = term.trim();
      if (!trimmed) return;
      setSavedSearches(prev => {
        const current = prev ?? [];
        if (current.includes(trimmed)) return current;
        return [trimmed, ...current].slice(0, MAX_SAVED_SEARCHES);
      });
    },
    [setSavedSearches],
  );

  const removeSearch = useCallback(
    (term: string) => {
      setSavedSearches(prev => (prev ?? []).filter(t => t !== term));
    },
    [setSavedSearches],
  );

  const clearSearches = useCallback(() => {
    setSavedSearches([]);
  }, [setSavedSearches]);

  return {
    savedSearches,
    addSearch,
    removeSearch,
    clearSearches,
  };
}
