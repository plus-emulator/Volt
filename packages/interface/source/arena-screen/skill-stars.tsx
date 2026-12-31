import type { LobbyPlayer } from '@volt/world';
import { Repeat } from 'solid-js';
import styles from './skill-stars.module.css';

const STARS_PER_METAL = 10;
const METALS = ['bronze', 'silver', 'gold'];

export const SkillStars = (props: { readonly player: LobbyPlayer }) => {
  const reached = () => Math.min(Math.max(props.player.level, 0), STARS_PER_METAL * METALS.length);
  const metal = () => METALS[Math.ceil(reached() / STARS_PER_METAL) - 1];
  const starCount = () => (reached() === 0 ? 0 : ((reached() - 1) % STARS_PER_METAL) + 1);
  return (
    <span
      class={styles['stars']}
      data-team={props.player.team}
      title={`${props.player.totalScore}/${props.player.scoreToNextLevel}`}
    >
      <Repeat count={STARS_PER_METAL}>
        {(position) => <span class={styles['star']} data-metal={position < starCount() ? metal() : undefined} />}
      </Repeat>
    </span>
  );
};
