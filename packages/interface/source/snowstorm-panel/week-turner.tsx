import type { RankedWeek } from '@volt/world';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './week-turner.module.css';

interface WeekTurnerProps {
  readonly week: RankedWeek;
  readonly onTurn: (weeksAgo: number) => void;
}

const nameWeek = (weeksAgo: number): string => {
  if (weeksAgo === 0) return 'This week';
  return weeksAgo === 1 ? 'Last week' : `${weeksAgo} weeks ago`;
};

export const WeekTurner = (props: WeekTurnerProps) => (
  <div class={styles['turner']}>
    <PushButton
      label="Earlier week"
      isDisabled={props.week.weeksAgo >= props.week.oldestWeek}
      onPress={() => props.onTurn(props.week.weeksAgo + 1)}
    >
      ‹
    </PushButton>
    <b>{nameWeek(props.week.weeksAgo)}</b>
    <PushButton
      label="Later week"
      isDisabled={props.week.weeksAgo === 0}
      onPress={() => props.onTurn(props.week.weeksAgo - 1)}
    >
      ›
    </PushButton>
  </div>
);
