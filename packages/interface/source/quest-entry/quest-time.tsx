import { createClock } from '../create-clock.ts';
import { measureAge } from '../measure-age.ts';
import { MILLISECONDS_PER_SECOND } from '../milliseconds-per-second.ts';
import { loadPanelArt } from '../panel-art.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './quest-entry.module.css';

const FEWEST_UNITS = 3;

export const QuestTime = (props: { readonly endsAt: number }) => {
  loadPanelArt('quests');
  const text = useWindowTexts();
  const now = createClock(MILLISECONDS_PER_SECOND);
  const describeTimeLeft = (): string => {
    const { amount, unit } = measureAge(Math.max(0, props.endsAt - now()) / MILLISECONDS_PER_SECOND, FEWEST_UNITS);
    return text(`friendlytime.${unit}.short`, { amount });
  };
  return <small class={styles['time']}>{describeTimeLeft()}</small>;
};
