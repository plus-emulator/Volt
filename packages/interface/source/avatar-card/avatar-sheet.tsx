import { Loading, Show } from 'solid-js';
import { BadgeRow } from '../badge-row/badge-row.tsx';
import { FigureImage } from '../figure-image/figure-image.tsx';
import { GroupBadgeButton } from '../group-badge-button/group-badge-button.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import { PlacedParts } from '../placed-parts/placed-parts.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import type { AvatarCardProps } from './avatar-card.tsx';
import { AvatarMotto } from './avatar-motto.tsx';
import styles from './avatar-sheet.module.css';
import { ChangeName } from '../change-name/change-name.tsx';
import { OwnSheetButtons } from './own-sheet-buttons.tsx';
import { PlayerSheetButtons } from './player-sheet-buttons.tsx';

interface AvatarSheetProps extends AvatarCardProps {
  readonly onShowMore: () => void;
}

export const AvatarSheet = (props: AvatarSheetProps) => {
  const readText = useWindowTexts();
  loadPanelArt('friends');
  const { avatar, badges, contributions, groups, player, profile } = props.people;
  return (
    <Panel title={props.target.name} phoneForm="sheet" onClose={props.onClose}>
      <div class={styles['sheet']}>
        <div class={styles['summary']}>
          <button
            class={styles['figure']}
            type="button"
            aria-label="Open profile"
            onClick={() => profile.open(props.target.accountId)}
          >
            <Loading>
              <FigureImage avatar={props.target} />
            </Loading>
          </button>
          <div class={styles['facts']}>
            <strong class={styles['name']}>{props.target.name}</strong>
            <AvatarMotto avatar={props.target} isOwnAvatar={props.isOwnAvatar} onChange={avatar.changeMotto} />
            <div class={styles['badges']}>
              <BadgeRow accountId={props.target.accountId} controls={badges}>
                <Show when={props.target.groupName}>
                  {(name) => <GroupBadgeButton groupId={props.target.groupId} title={name()} controls={groups} />}
                </Show>
              </BadgeRow>
            </div>
            <span class={styles['score']}>
              {readText('infostand.text.achievement_score')} {props.target.achievementScore}
            </span>
          </div>
        </div>
        <Show when={props.isChangingName}>
          <ChangeName avatar={avatar} player={player} />
        </Show>
        <PlacedParts parts={contributions.parts.avatarCard} place={{ avatar: props.target }} />
        <div class={styles['commands']}>
          <Show when={props.isOwnAvatar} fallback={<PlayerSheetButtons {...props} />}>
            <OwnSheetButtons people={props.people} accountId={props.target.accountId} />
          </Show>
          <PushButton onPress={props.onShowMore}>More</PushButton>
        </div>
      </div>
    </Panel>
  );
};
