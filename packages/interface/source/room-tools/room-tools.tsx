import { type Element as SolidElement, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import type { PreferenceControls } from '../preference-controls.ts';
import styles from './room-tools.module.css';

interface RoomToolsProps {
  readonly controls: PreferenceControls;
  readonly children: SolidElement;
}

export const RoomTools = (props: RoomToolsProps) => {
  const isOpen = followSource(props.controls.preferences, ({ hasRoomTools }) => hasRoomTools);
  return (
    <section class={styles['tools']} aria-label="Room tools">
      <button
        class={styles['handle']}
        type="button"
        title={isOpen() ? 'Hide the room tools' : 'Show the room tools'}
        aria-expanded={isOpen() ? 'true' : 'false'}
        onClick={() => props.controls.showRoomTools(!isOpen())}
      >
        <ArtIcon name="tools-arrow" title="‹" />
      </button>
      <Show when={isOpen()}>
        <div class={styles['list']}>{props.children}</div>
      </Show>
    </section>
  );
};
