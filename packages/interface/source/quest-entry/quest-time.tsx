import { createClock } from '../create-clock.ts';
import { describeTimeSpan } from '../measure-age.ts';
import { MILLISECONDS_PER_SECOND } from '../milliseconds-per-second.ts';
import { loadPanelArt } from '../panel-art.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './quest-entry.module.css';

export const QuestTime = (props: { readonly endsAt: number }) => {
  loadPanelArt('quests');
  const text = useWindowTexts();
  const now = createClock(MILLISECONDS_PER_SECOND);
  const secondsLeft = () => Math.max(0, props.endsAt - now()) / MILLISECONDS_PER_SECOND;
  return <small class={styles['time']}>{describeTimeSpan(text, secondsLeft(), '.short')}</small>;
};
