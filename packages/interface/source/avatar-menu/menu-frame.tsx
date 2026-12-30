import { createSignal, type Element as SolidElement, Show } from 'solid-js';
import { FollowingFrame } from '../following-frame/following-frame.tsx';
import { placeAroundAvatar } from '../following-frame/place-frame.ts';
import { isTyping } from '../is-typing.ts';
import { loadPanelArt } from '../panel-art.ts';
import type { ScreenPoint } from '../room-view.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './avatar-menu.module.css';

interface MenuFrameProps {
  readonly label: string;
  readonly name: SolidElement;
  readonly follow: (onMove: (point: ScreenPoint | undefined) => void) => () => void;
  readonly children: SolidElement;
  readonly look: 'group' | 'other' | 'own' | 'pet';
  readonly mark?: SolidElement;
  readonly onOpenName: (() => void) | undefined;
}

const [isFolded, setFolded] = createSignal(false);

const MenuName = (props: Pick<MenuFrameProps, 'name' | 'onOpenName'>) => {
  const readText = useWindowTexts();
  return (
    <Show when={props.onOpenName} fallback={<strong class={styles['name']}>{props.name}</strong>}>
      <button
        class={styles['name']}
        type="button"
        title={readText('infostand.profile.link.tooltip')}
        onClick={() => props.onOpenName?.()}
      >
        {props.name}
      </button>
    </Show>
  );
};

export const MenuFrame = (props: MenuFrameProps) => {
  const [menu, setMenu] = createSignal<HTMLElement | undefined>(undefined, { ownedWrite: true });
  let hasAppeared = false;
  const appear = (): void => {
    hasAppeared = true;
    if (!isTyping()) menu()?.focus({ preventScroll: true });
  };
  const follow = (onMove: (point: ScreenPoint | undefined) => void): (() => void) =>
    props.follow((point) => {
      onMove(point);
      if (point && !hasAppeared) appear();
    });
  loadPanelArt('selected-avatar');
  return (
    <FollowingFrame follow={follow} place={placeAroundAvatar} isClearOfCards>
      <nav
        ref={setMenu}
        class={styles['menu']}
        data-own={props.look === 'other' ? undefined : ''}
        data-pet={props.look === 'pet' ? '' : undefined}
        data-group={props.look === 'group' ? '' : undefined}
        data-folded={isFolded() ? '' : undefined}
        tabindex={-1}
        aria-label={props.label}
      >
        <Show when={!isFolded()}>
          {props.mark && <span class={styles['mark']}>{props.mark}</span>}
          <MenuName name={props.name} onOpenName={props.onOpenName} />
          <div class={styles['commands']}>{props.children}</div>
        </Show>
        <button
          class={styles['fold']}
          type="button"
          aria-label={isFolded() ? 'Unfold the menu' : 'Fold the menu'}
          aria-expanded={isFolded() ? 'false' : 'true'}
          onClick={() => setFolded(!isFolded())}
        />
      </nav>
    </FollowingFrame>
  );
};
