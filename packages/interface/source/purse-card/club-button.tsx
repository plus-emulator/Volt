import { onSettled } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import type { ClubControls } from '../club-controls.ts';
import { describeDuration } from '../describe-duration.ts';
import { followSource } from '../follow-source.ts';
import styles from './purse-card.module.css';

interface ClubButtonProps {
  readonly controls: ClubControls;
  readonly onPress: () => void;
}

export const ClubButton = (props: ClubButtonProps) => {
  const { club, commands } = props.controls;
  const minutesLeft = followSource(club, ({ membership }) => membership?.minutesLeft ?? 0);
  onSettled(commands.requestMembership);
  return (
    <button class={styles['offer']} type="button" title="Habbo Club" onClick={() => props.onPress()}>
      <ArtIcon name="club" title="" />
      {minutesLeft() > 0 ? describeDuration(minutesLeft()) : 'Join'}
    </button>
  );
};
