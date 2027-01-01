import { createSignal, type Element as SolidElement, Show } from 'solid-js';
import { FollowingFrame } from '../following-frame/following-frame.tsx';
import { placeAroundAvatar, placeOnScreen } from '../following-frame/place-frame.ts';
import { IS_PHONE } from '../is-phone.ts';
import { isTyping } from '../is-typing.ts';
import { loadPanelArt } from '../panel-art.ts';
import type { ScreenPoint } from '../room-view.ts';
import { useWindowTexts } from '../window-texts.tsx';
import bubbleStyles from './avatar-bubble.module.css';
import styles from './avatar-menu.module.css';
import '../window-foundation.css';

interface MenuFrameProps {
  readonly label: string;
  readonly name?: SolidElement;
  readonly follow: (onMove: (point: ScreenPoint | undefined) => void) => () => void;
  readonly children: SolidElement;
  readonly look: 'bare' | 'group' | 'other' | 'own' | 'pet' | 'wired';
  readonly mark?: SolidElement;
  readonly onOpenName: (() => void) | undefined;
}

const [isFolded, setFolded] = createSignal(false);

const describeLook = (look: MenuFrameProps['look']) => ({
  'data-bare': look === 'bare' ? '' : undefined,
  'data-own': look === 'other' ? undefined : '',
  'data-pet': look === 'pet' ? '' : undefined,
  'data-group': look === 'group' ? '' : undefined,
  'data-wired': look === 'wired' ? '' : undefined,
});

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
  const canFold = () => props.look !== 'wired' && props.look !== 'bare';
  const isShownFolded = () => canFold() && isFolded();
  const [menu, setMenu] = createSignal<HTMLElement | undefined>(undefined, { ownedWrite: true });
  let hasAppeared = false;
  let move: ((point: ScreenPoint | undefined) => void) | undefined;
  let latestPoint: ScreenPoint | undefined;
  const appear = (): void => {
    hasAppeared = true;
    if (!isTyping()) menu()?.focus({ preventScroll: true });
  };
  const follow = (onMove: (point: ScreenPoint | undefined) => void): (() => void) =>
    props.follow((point) => {
      move = onMove;
      latestPoint = point;
      if (!point || !menu()?.matches(':hover')) onMove(point);
      if (point && !hasAppeared) appear();
    });
  loadPanelArt('selected-avatar');
  return (
    <FollowingFrame follow={follow} place={IS_PHONE ? placeAroundAvatar : placeOnScreen} isClearOfCards={IS_PHONE}>
      <nav
        ref={setMenu}
        class={[bubbleStyles['bubble'], styles['menu']]}
        {...describeLook(props.look)}
        data-folded={isShownFolded() ? '' : undefined}
        tabindex={-1}
        aria-label={props.label}
        onPointerLeave={() => move?.(latestPoint)}
      >
        <Show when={!isShownFolded()}>
          {props.mark && <span class={styles['mark']}>{props.mark}</span>}
          {props.name && <MenuName name={props.name} onOpenName={props.onOpenName} />}
          <div class={styles['commands']}>{props.children}</div>
        </Show>
        <Show when={canFold()}>
          <button
            class={styles['fold']}
            type="button"
            aria-label={isFolded() ? 'Unfold the menu' : 'Fold the menu'}
            aria-expanded={isFolded() ? 'false' : 'true'}
            onClick={() => setFolded(!isFolded())}
          />
        </Show>
      </nav>
    </FollowingFrame>
  );
};
