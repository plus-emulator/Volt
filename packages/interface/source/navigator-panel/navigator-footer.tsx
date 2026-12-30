import { Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './navigator-footer.module.css';

interface NavigatorFooterProps {
  readonly controls: NavigatorControls;
  readonly onCreate: () => void;
  readonly onClose: () => void;
}

interface FooterButtonProps {
  readonly name: 'create' | 'promote' | 'random';
  readonly onPress: () => void;
}

const EVENT_CATEGORIES = new Set(['roomads_view', 'myworld_view']);

const FooterButton = (props: FooterButtonProps) => {
  const readText = useWindowTexts();
  return (
    <button
      class={styles[props.name]}
      type="button"
      title={readText(`navigator.tooltip.${props.name}.room`)}
      onClick={() => props.onPress()}
    >
      {readText(`navigator.${props.name}.room`)}
    </button>
  );
};

export const NavigatorFooter = (props: NavigatorFooterProps) => {
  const { enterRandomRoom, navigator, openEventShop } = props.controls;
  const enterRandomly = (): void => {
    enterRandomRoom();
    props.onClose();
  };
  const hasEvents = followSource(navigator, ({ search }) => EVENT_CATEGORIES.has(search.category));
  return (
    <div class={styles['footer']}>
      <FooterButton name="create" onPress={props.onCreate} />
      <Show when={hasEvents()} fallback={<FooterButton name="random" onPress={enterRandomly} />}>
        <FooterButton name="promote" onPress={openEventShop} />
      </Show>
    </div>
  );
};
