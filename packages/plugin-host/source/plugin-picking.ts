import { HIGHLIGHT_LOOKS, type RoomPicking } from '@volt/interface';
import { isListOf, isNumber, isOneOf, isRecordOf, type PluginApi } from '@volt/plugin-api';
import type { HolderReference } from '@volt/world';
import type { PluginRun } from './plugin-run.ts';

const isLook = isOneOf(...HIGHLIGHT_LOOKS);
const isHolderList = isListOf(isRecordOf<HolderReference>({ kind: isOneOf('floor', 'wall', 'avatar'), id: isNumber }));

export const createPluginPicking = (run: PluginRun, picking: RoomPicking): PluginApi['picking'] => ({
  highlight: (holders, look) => {
    if (!isLook(look)) throw new TypeError(`A highlight needs one of the looks ${HIGHLIGHT_LOOKS.join(', ')}`);
    if (!isHolderList(holders)) throw new TypeError('A highlight needs holders with a kind and an id');
    return run.keep(picking.highlight(holders, look));
  },
  pickFurniture: (onPick) => run.keep(picking.pickFurniture(run.protect(onPick))),
  pickTile: (onPick) => run.keep(picking.pickTile(run.protect(onPick))),
  pickArea: (onPick, gesture) => run.keep(picking.pickArea(run.protect(onPick), gesture)),
});
