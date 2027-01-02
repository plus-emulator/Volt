import type { Player } from '@volt/world';
import { createUniqueId, type Element as SolidElement } from 'solid-js';
import { useFirstRoomTexts } from '../first-room-texts.ts';
import menuStyles from '../icon-menu/icon-menu.module.css';
import type { FlightGoal } from '../toolbar-flight/fly-to-toolbar.ts';
import styles from './me-menu.module.css';
import { OwnPortrait } from './own-portrait.tsx';

interface MeMenuProps {
  readonly player: Player;
  readonly count: SolidElement;
  readonly children: SolidElement;
  readonly onOpen: () => void;
}

export const MeMenu = (props: MeMenuProps) => {
  const readText = useFirstRoomTexts();
  const menuId = createUniqueId();
  const openerId = createUniqueId();
  const countId = createUniqueId();
  return (
    <>
      <button
        id={openerId}
        class={styles['opener']}
        style={{ 'anchor-name': `--${menuId}`, '--label-anchor': `--${menuId}` }}
        type="button"
        data-flight-goal={'me' satisfies FlightGoal}
        data-label={readText('toolbar.icon.label.memenu')}
        aria-label={readText('toolbar.icon.label.memenu')}
        aria-labelledby={`${openerId} ${countId}`}
        popovertarget={menuId}
      >
        <OwnPortrait player={props.player} />
        <span id={countId} class={styles['count']}>
          {props.count}
        </span>
      </button>
      <div
        id={menuId}
        class={[menuStyles['menu'], styles['menu']]}
        data-part="small-panel"
        style={{ 'position-anchor': `--${menuId}` }}
        popover="auto"
        onToggle={({ newState }) => {
          if (newState === 'open') props.onOpen();
        }}
      >
        {props.children}
      </div>
    </>
  );
};
