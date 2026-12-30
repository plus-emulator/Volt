import { createSignal, type Element as SolidElement } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import { IS_PHONE } from '../is-phone.ts';
import type { PreferenceControls } from '../preference-controls.ts';
import styles from './room-tools.module.css';

interface RoomToolsProps {
  readonly controls: PreferenceControls;
  readonly children: SolidElement;
  readonly beside: SolidElement;
}

export const RoomTools = (props: RoomToolsProps) => {
  const isWantedOpen = followSource(props.controls.preferences, ({ hasRoomTools }) => hasRoomTools);
  const [isOpenOnPhone, setIsOpenOnPhone] = createSignal(false);
  const isOpen = () => (IS_PHONE ? isOpenOnPhone() : isWantedOpen());
  const toggle = (): void => {
    if (IS_PHONE) setIsOpenOnPhone(!isOpen());
    else props.controls.showRoomTools(!isOpen());
  };
  return (
    <section class={styles['tools']} aria-label="Room tools">
      <button
        class={styles['handle']}
        type="button"
        title={isOpen() ? 'Hide the room tools' : 'Show the room tools'}
        aria-expanded={isOpen() ? 'true' : 'false'}
        onClick={toggle}
      >
        <ArtIcon name="tools-arrow" title="‹" />
      </button>
      <div class={styles['list']} hidden={!isOpen()}>
        {props.children}
      </div>
      {props.beside}
    </section>
  );
};
