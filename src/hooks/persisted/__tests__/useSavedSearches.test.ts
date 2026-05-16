import {
  act,
  renderHook,
  RenderHookResult,
} from '@testing-library/react-native';

import useSavedSearches from '../useSavedSearches';

type Hook = ReturnType<typeof useSavedSearches>;

// useMMKVObject uses the default MMKV instance, independent of the app's
// custom MMKVStorage. Clearing via the hook itself keeps tests isolated
// without breaking testing-library's no-render-in-lifecycle rule.
const setupHook = (): RenderHookResult<Hook, unknown> => {
  const utils = renderHook(() => useSavedSearches());
  act(() => utils.result.current.clearSearches());
  return utils;
};

describe('useSavedSearches', () => {
  it('starts empty and adds new terms to the front', () => {
    const { result } = setupHook();
    expect(result.current.savedSearches).toEqual([]);

    act(() => result.current.addSearch('isekai'));
    act(() => result.current.addSearch('cultivation'));

    expect(result.current.savedSearches).toEqual(['cultivation', 'isekai']);
  });

  it('trims whitespace and rejects duplicates and blank entries', () => {
    const { result } = setupHook();

    act(() => result.current.addSearch('  fantasy  '));
    act(() => result.current.addSearch('fantasy'));
    act(() => result.current.addSearch(''));
    act(() => result.current.addSearch('   '));

    expect(result.current.savedSearches).toEqual(['fantasy']);
  });

  it('caps the saved list at 12 entries (oldest dropped)', () => {
    const { result } = setupHook();

    act(() => {
      for (let i = 0; i < 15; i++) {
        result.current.addSearch(`term-${i}`);
      }
    });

    expect(result.current.savedSearches.length).toBe(12);
    expect(result.current.savedSearches[0]).toBe('term-14');
    expect(result.current.savedSearches[11]).toBe('term-3');
  });

  it('removeSearch deletes a specific term, clearSearches empties the list', () => {
    const { result } = setupHook();

    act(() => {
      result.current.addSearch('a');
      result.current.addSearch('b');
      result.current.addSearch('c');
    });

    act(() => result.current.removeSearch('b'));
    expect(result.current.savedSearches).toEqual(['c', 'a']);

    act(() => result.current.clearSearches());
    expect(result.current.savedSearches).toEqual([]);
  });
});
