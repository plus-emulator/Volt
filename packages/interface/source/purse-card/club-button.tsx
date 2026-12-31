import { onSettled, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { ClubControls } from '../club-controls.ts';
import { useFirstRoomTexts } from '../first-room-texts.ts';
import { followSource } from '../follow-source.ts';
import { measureAge } from '../measure-age.ts';
import { SECONDS_PER_MINUTE } from '../write-duration.ts';
import styles from './purse-card.module.css';

const FEWEST_UNITS = 3;

interface ClubButtonProps {
  readonly controls: ClubControls;
  readonly onPress: () => void;
}

export const ClubButton = (props: ClubButtonProps) => {
  const readText = useFirstRoomTexts();
  const { club, commands } = props.controls;
  const minutesLeft = followSource(club, ({ membership }) => membership?.minutesLeft ?? 0);
  const describeTimeLeft = (): string => {
    const { amount, unit } = measureAge(minutesLeft() * SECONDS_PER_MINUTE, FEWEST_UNITS);
    return readText(`friendlytime.${unit}.short`).replace('%amount%', String(amount));
  };
  onSettled(commands.requestMembership);
  return (
    <button class={styles['offer']} type="button" title={readText('catalog.club.hc')} onClick={() => props.onPress()}>
      <ArtIcon name="club" title="" />
      <Show
        when={minutesLeft() > 0}
        fallback={<b class={styles['join']}>{readText('purse.clubdays.zero.amount.text')}</b>}
      >
        {describeTimeLeft()}
      </Show>
    </button>
  );
};
