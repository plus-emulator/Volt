import { FC } from 'react';
import { WiredAdvancedSourceRow, WiredAdvancedSourceRows } from '../WiredAdvancedSourceRows';

/** The Wired UI boxes hide the pick instructions, so the picked-furni row carries the pick count. */
const WIRED_UI_FURNI: WiredAdvancedSourceRow = { kind: 'furni', slot: 0, title: 'wiredfurni.params.sources.furni.title.wired_ui', pickCount: true };

/** The "Select Wired UI:" row, plus the users source row for conditions and effects. */
export const WiredUiSources: FC<{ users?: boolean }> = ({ users = false }) => (
    <WiredAdvancedSourceRows rows={users ? [WIRED_UI_FURNI, { kind: 'users', slot: 0 }] : [WIRED_UI_FURNI]} />
);
