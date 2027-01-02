import { CountdownClock } from '../countdown-clock/countdown-clock.tsx';
import styles from './custom-widget.module.css';

export const WidgetTimer = (props: { readonly text: string; readonly endsAt: number }) => (
  <div class={styles['timer']}>
    {props.text}
    <CountdownClock endsAt={props.endsAt} />
  </div>
);
