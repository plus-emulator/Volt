import type { PluginApi } from '@volt/plugin-api';
import type { Moment } from './generated/messages.ts';

export const locatePicture = ({ locateImage }: Pick<PluginApi, 'locateImage'>, moment: Moment): string =>
  locateImage(`reception/scenes/${moment.toLowerCase()}.png`);
