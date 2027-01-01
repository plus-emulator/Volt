import { useWindowTexts } from '../window-texts.tsx';
import styles from './matches-left.module.css';

export const MatchesLeft = (props: { readonly count: number }) => {
  const readText = useWindowTexts();
  return (
    <>
      {readText('snowwar.games_left')}{' '}
      <b class={styles['count']} data-empty={props.count === 0 ? '' : undefined}>
        {props.count}
      </b>
    </>
  );
};
