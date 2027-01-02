import { OWN_ROOMS, ROOM_EVENTS } from '@volt/world';
import { EVENT_SHOP_LINK, type LinkControls } from '../link-controls.ts';
import { Show } from 'solid-js';
import type { NavigatorControls } from '../navigator-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './navigator-footer.module.css';

interface NavigatorFooterProps {
  readonly controls: NavigatorControls;
  readonly links: LinkControls;
  readonly onCreate: () => void;
  readonly onClose: () => void;
}

interface FooterButtonProps {
  readonly name: 'create' | 'promote' | 'random';
  readonly onPress: () => void;
}

const EVENT_CATEGORIES = new Set<string>([ROOM_EVENTS, OWN_ROOMS]);

const FooterButton = (props: FooterButtonProps) => {
  const readText = useWindowTexts();
  return (
    <button
      class={styles[props.name]}
      data-part="banner"
      type="button"
      title={readText(`navigator.tooltip.${props.name}.room`)}
      onClick={() => props.onPress()}
    >
      {readText(`navigator.${props.name}.room`)}
    </button>
  );
};

export const NavigatorFooter = (props: NavigatorFooterProps) => {
  const { browsing, commands } = props.controls;
  const enterRandomly = (): void => {
    commands.enterSuggestedRoom('random_friending_room');
    props.onClose();
  };
  const hasEvents = () => EVENT_CATEGORIES.has(browsing.search().category);
  return (
    <div class={styles['footer']}>
      <FooterButton name="create" onPress={props.onCreate} />
      <Show when={hasEvents()} fallback={<FooterButton name="random" onPress={enterRandomly} />}>
        <FooterButton name="promote" onPress={() => props.links.follow(EVENT_SHOP_LINK)} />
      </Show>
    </div>
  );
};
