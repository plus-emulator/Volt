import type { MysteryKeys } from '@volt/world';
import { untrack } from 'solid-js';
import { LookButton } from '../look-button/look-button.tsx';
import { MysteryThing } from '../mystery-thing/mystery-thing.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './mystery-box-panel.module.css';

interface MysteryBoxPanelProps {
  readonly isOwn: boolean;
  readonly keys: MysteryKeys;
  readonly starUrl: string;
  readonly onRelease: () => void;
}

const DIALOG_RULES: WindowRules = { size: [361, 'auto'], dragArea: 'none' };

const OWNER_KEYS = {
  title: 'mysterybox.dialog.owner.title',
  subtitle: 'mysterybox.dialog.owner.subtitle',
  waiting: 'mysterybox.dialog.owner.waiting',
  cancel: 'mysterybox.dialog.owner.cancel',
} as const;
const KEY_HOLDER_KEYS = {
  title: 'mysterybox.dialog.other.title',
  subtitle: 'mysterybox.dialog.other.subtitle',
  waiting: 'mysterybox.dialog.other.waiting',
  cancel: 'mysterybox.dialog.other.cancel',
} as const;

export const MysteryBoxPanel = (props: MysteryBoxPanelProps) => {
  loadPanelArt('mystery-keys');
  const readText = useWindowTexts();
  const isOwn = untrack(() => props.isOwn);
  const keys = isOwn ? OWNER_KEYS : KEY_HOLDER_KEYS;
  const held = isOwn ? 'box' : 'key';
  const needed = isOwn ? 'key' : 'box';
  const color = untrack(() => (isOwn ? props.keys.boxColor : props.keys.keyColor));
  return (
    <Panel title={readText(keys.title)} frame="illumina" rules={DIALOG_RULES} onClose={props.onRelease}>
      <div class={styles['dialog']}>
        <span class={styles['reward']}>
          <img src={props.starUrl} alt="" />
          <MysteryThing thing={held} color={color} isSmall={false} />
        </span>
        <strong class={styles['subtitle']}>{readText(keys.subtitle)}</strong>
        <p class={styles['needed']}>
          <MysteryThing thing={needed} color={color} isSmall={false} />
          {readText(keys.waiting)}
        </p>
        <LookButton look="etched" onPress={props.onRelease}>
          {readText(keys.cancel)}
        </LookButton>
      </div>
    </Panel>
  );
};
