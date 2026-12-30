import type { RankedWeek } from '@volt/world';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './week-turner.module.css';

interface WeekTurnerProps {
  readonly week: RankedWeek;
  readonly onTurn: (weeksAgo: number) => void;
}

export const WeekTurner = (props: WeekTurnerProps) => {
  const readText = useWindowTexts();
  const describeWeek = (): string => {
    const { weeksAgo } = props.week;
    if (weeksAgo === 0) return readText('snowwar.leaderboard.this_week');
    return weeksAgo === 1 ? 'Last week' : `${weeksAgo} weeks ago`;
  };
  return (
    <div class={styles['turner']}>
      <PushButton
        label="Earlier week"
        isDisabled={props.week.weeksAgo >= props.week.oldestWeek}
        onPress={() => props.onTurn(props.week.weeksAgo + 1)}
      >
        ‹
      </PushButton>
      <b>{describeWeek()}</b>
      <PushButton
        label="Later week"
        isDisabled={props.week.weeksAgo === 0}
        onPress={() => props.onTurn(props.week.weeksAgo - 1)}
      >
        ›
      </PushButton>
    </div>
  );
};
