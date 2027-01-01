import type { PlayerProfile } from '@volt/world';
import { Loading, Show } from 'solid-js';
import { BadgeRow } from '../badge-row/badge-row.tsx';
import { describeDay } from '../describe-time.ts';
import { FigureImage } from '../figure-image/figure-image.tsx';
import { measureAge } from '../measure-age.ts';
import type { HotelControls } from '../hotel-controls.ts';
import cornerStyles from '../pixel-corners/pixel-corners.module.css';
import { StyledText } from '../styled-text/styled-text.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { FriendshipState } from './friendship-state.tsx';
import { OwnProfileLinks } from './own-profile-links.tsx';
import styles from './profile-identity.module.css';

interface ProfileIdentityProps {
  readonly shown: PlayerProfile;
  readonly isOwnProfile: boolean;
  readonly controls: Pick<HotelControls, 'badges' | 'friends' | 'links' | 'locateImage' | 'openPanel' | 'player'>;
}

const FEWEST_UNITS = 3;

export const ProfileIdentity = (props: ProfileIdentityProps) => {
  const { badges, locateImage } = props.controls;
  const readText = useWindowTexts();
  const describeLastVisit = (): string => {
    const { amount, unit } = measureAge(props.shown.secondsSinceVisit, FEWEST_UNITS);
    return readText(`friendlytime.${unit}.ago`, { amount });
  };
  return (
    <section class={styles['identity']}>
      <div class={styles['looks']}>
        <Loading>
          <FigureImage avatar={{ figure: props.shown.figure, kind: 'player' }} />
        </Loading>
      </div>
      <div class={styles['facts']}>
        <span>
          <StyledText name="extendedprofile.username" values={{ username: props.shown.name }} />
        </span>
        <i>{props.shown.motto}</i>
        <Show when={props.shown.registeredOn} fallback={<span />}>
          {(registeredOn) => (
            <span>
              <StyledText name="extendedprofile.created" values={{ created: describeDay(registeredOn()) }} />
            </span>
          )}
        </Show>
        <span>
          <StyledText name="extendedprofile.last.login" values={{ lastlogin: describeLastVisit() }} />
        </span>
        <div class={styles['state']}>
          <span class={styles['presence']} data-online={props.shown.isOnline ? '' : undefined}>
            <img
              src={locateImage(`guilds/${props.shown.isOnline ? 'online' : 'offline'}_icon.png`)}
              alt={readText(props.shown.isOnline ? 'friendlist.online' : 'friendlist.offline')}
            />
          </span>
          <FriendshipState shown={props.shown} isOwnProfile={props.isOwnProfile} controls={props.controls.friends} />
        </div>
      </div>
      <Show when={props.isOwnProfile}>
        <OwnProfileLinks controls={props.controls} />
      </Show>
      <div class={[styles['badges'], cornerStyles['cut']]}>
        <BadgeRow accountId={props.shown.accountId} controls={badges} />
      </div>
    </section>
  );
};
