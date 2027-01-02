import { API_VERSION } from '@volt/plugin-api/description';
import { THEME_CONTRACT } from '@volt/plugin-api/theme-description';
import type { Plugin } from 'vite';

export const writeVersions = (): Plugin => ({
  name: 'write-versions',
  generateBundle() {
    const source = JSON.stringify({ pluginApi: API_VERSION, themeContract: THEME_CONTRACT });
    this.emitFile({ type: 'asset', fileName: 'volt-versions.json', source });
  },
});
