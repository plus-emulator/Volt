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

const LIST_AWAY = '-9.125rem';
const SLIDE: KeyframeAnimationOptions = { duration: 140, easing: 'cubic-bezier(0.333, 1, 0.667, 1)' };

export const RoomTools = (props: RoomToolsProps) => {
  const isWantedOpen = followSource(props.controls.preferences, ({ hasRoomTools }) => hasRoomTools);
  const [isOpenOnPhone, setIsOpenOnPhone] = createSignal(false);
  const isOpen = () => (IS_PHONE ? isOpenOnPhone() : isWantedOpen());
  let list: HTMLElement | undefined;
  const slide = (from: string, to: string): Animation | undefined =>
    list?.animate({ marginInlineStart: [from, to] }, SLIDE);
  const toggle = (): void => {
    if (IS_PHONE) {
      setIsOpenOnPhone(!isOpen());
      return;
    }
    if (isOpen()) {
      slide('0', LIST_AWAY)?.addEventListener('finish', () => props.controls.commands.showRoomTools(false));
      return;
    }
    slide(LIST_AWAY, '0');
    props.controls.commands.showRoomTools(true);
  };
  return (
    <section class={styles['tools']} data-part="room-tools" aria-label="Room tools">
      <button
        class={styles['handle']}
        data-part="handle"
        type="button"
        title={isOpen() ? 'Hide the room tools' : 'Show the room tools'}
        aria-expanded={isOpen() ? 'true' : 'false'}
        onClick={toggle}
      >
        <ArtIcon name="tools-arrow" title="‹" />
      </button>
      <div
        ref={(element) => {
          list = element;
        }}
        class={styles['list']}
        hidden={!isOpen()}
      >
        {props.children}
      </div>
      {props.beside}
    </section>
  );
};
