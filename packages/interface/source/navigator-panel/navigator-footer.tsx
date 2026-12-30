import { Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import styles from './navigator-footer.module.css';

interface NavigatorFooterProps {
  readonly controls: NavigatorControls;
  readonly onCreate: () => void;
  readonly onClose: () => void;
}

const EVENT_CATEGORIES = new Set(['roomads_view', 'myworld_view']);

export const NavigatorFooter = (props: NavigatorFooterProps) => {
  const { enterRandomRoom, navigator, openEventShop } = props.controls;
  const enterRandomly = (): void => {
    enterRandomRoom();
    props.onClose();
  };
  const hasEvents = followSource(navigator, ({ search }) => EVENT_CATEGORIES.has(search.category));
  return (
    <div class={styles['footer']}>
      <button class={styles['create']} type="button" title="Make a new room" onClick={() => props.onCreate()}>
        Create Room
      </button>
      <Show
        when={hasEvents()}
        fallback={
          <button class={styles['random']} type="button" title="Go to a random room" onClick={enterRandomly}>
            Somewhere new
          </button>
        }
      >
        <button class={styles['promote']} type="button" title="Advertise an event in your room" onClick={openEventShop}>
          Promote event
        </button>
      </Show>
    </div>
  );
};
