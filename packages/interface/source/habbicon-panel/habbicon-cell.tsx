import { type Habbicon, isOwnedHabbicon } from '@volt/world';
import { Show } from 'solid-js';
import type { HabbiconControls } from '../habbicon-controls.ts';
import { HabbiconImage } from '../habbicon-image/habbicon-image.tsx';
import { IconCell } from '../icon-cell/icon-cell.tsx';
import styles from './habbicon-panel.module.css';

interface HabbiconCellProps {
  readonly habbicon: Habbicon;
  readonly title: string;
  readonly isNew: boolean;
  readonly isSelected: boolean;
  readonly loadImage: HabbiconControls['loadImage'];
  readonly onSelect: () => void;
}

const SIGNS: Readonly<Partial<Record<Habbicon['state'], string>>> = { favourite: '★', claimable: '!' };

export const HabbiconCell = (props: HabbiconCellProps) => (
  <IconCell
    title={props.title}
    label={props.title}
    isNew={props.isNew}
    isSelected={props.isSelected}
    onSelect={props.onSelect}
  >
    <span class={!isOwnedHabbicon(props.habbicon) && styles['missing']}>
      <HabbiconImage habbiconId={props.habbicon.id} loadImage={props.loadImage} />
    </span>
    <Show when={SIGNS[props.habbicon.state]}>{(sign) => <span class={styles['sign']}>{sign()}</span>}</Show>
  </IconCell>
);
