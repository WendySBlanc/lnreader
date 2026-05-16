import { act, renderHook } from '@testing-library/react-native';

import { PluginItem } from '@plugins/types';
import { MMKVStorage, setMMKVObject } from '@utils/mmkv/mmkv';
import usePlugins, { INSTALLED_PLUGINS } from '../usePlugins';
import { updatePlugin as _update } from '@plugins/pluginManager';

jest.mock('@plugins/pluginManager', () => ({
  installPlugin: jest.fn(),
  uninstallPlugin: jest.fn(),
  updatePlugin: jest.fn(),
  fetchPlugins: jest.fn(),
  LOCAL_PLUGIN_ID: 'local',
}));

const makePlugin = (overrides: Partial<PluginItem> = {}): PluginItem => ({
  id: 'plg-1',
  name: 'Plugin 1',
  version: '1.0.0',
  url: 'https://example.com/p1.js',
  site: 'https://example.com',
  lang: 'English',
  iconUrl: 'https://example.com/icon.png',
  ...overrides,
});

const installed = (plugins: PluginItem[]) =>
  setMMKVObject(INSTALLED_PLUGINS, plugins);

describe('usePlugins.updateAllPlugins', () => {
  beforeEach(() => {
    MMKVStorage.clearAll();
    (_update as jest.Mock).mockReset();
  });

  it('returns 0/0 when no installed plugin needs an update', async () => {
    installed([
      makePlugin({ id: 'a', hasUpdate: false }),
      makePlugin({ id: 'b' }),
    ]);

    const { result } = renderHook(() => usePlugins());

    let outcome: { updated: number; failed: number } | undefined;
    await act(async () => {
      outcome = await result.current.updateAllPlugins();
    });

    expect(outcome).toEqual({ updated: 0, failed: 0 });
    expect(_update).not.toHaveBeenCalled();
  });

  it('updates only plugins with hasUpdate=true', async () => {
    installed([
      makePlugin({ id: 'a', hasUpdate: true, version: '1.0.0' }),
      makePlugin({ id: 'b', hasUpdate: false }),
      makePlugin({ id: 'c', hasUpdate: true, version: '1.0.0' }),
    ]);

    (_update as jest.Mock).mockImplementation((plg: PluginItem) =>
      Promise.resolve({
        id: plg.id,
        name: plg.name,
        site: plg.site,
        version: '2.0.0',
      }),
    );

    const { result } = renderHook(() => usePlugins());

    let outcome: { updated: number; failed: number } | undefined;
    await act(async () => {
      outcome = await result.current.updateAllPlugins();
    });

    expect(outcome).toEqual({ updated: 2, failed: 0 });
    expect(_update).toHaveBeenCalledTimes(2);
    expect((_update as jest.Mock).mock.calls.map(c => c[0].id)).toEqual([
      'a',
      'c',
    ]);
  });

  it('counts failures without aborting the batch', async () => {
    installed([
      makePlugin({ id: 'a', hasUpdate: true, version: '1.0.0' }),
      makePlugin({ id: 'b', hasUpdate: true, version: '1.0.0' }),
      makePlugin({ id: 'c', hasUpdate: true, version: '1.0.0' }),
    ]);

    (_update as jest.Mock).mockImplementation((plg: PluginItem) => {
      if (plg.id === 'b') {
        return Promise.reject(new Error('network down'));
      }
      return Promise.resolve({
        id: plg.id,
        name: plg.name,
        site: plg.site,
        version: '2.0.0',
      });
    });

    const { result } = renderHook(() => usePlugins());

    let outcome: { updated: number; failed: number } | undefined;
    await act(async () => {
      outcome = await result.current.updateAllPlugins();
    });

    expect(outcome).toEqual({ updated: 2, failed: 1 });
    expect(_update).toHaveBeenCalledTimes(3);
  });
});
