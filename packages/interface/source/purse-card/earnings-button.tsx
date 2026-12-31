import { countReady, type Progress } from '@volt/world';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { useFirstRoomTexts } from '../first-room-texts.ts';
import { followSource } from '../follow-source.ts';
import styles from './purse-card.module.css';

interface EarningsButtonProps {
  readonly progress: Progress;
  readonly onPress: () => void;
}

export const EarningsButton = (props: EarningsButtonProps) => {
  const readText = useFirstRoomTexts();
  const hasEarnings = followSource(props.progress, (progress) => countReady(progress).earnings > 0);
  return (
    <button
      class={styles['offer']}
      type="button"
      title={hasEarnings() ? 'Something is waiting for you' : undefined}
      data-ready={hasEarnings() ? '' : undefined}
      onClick={() => props.onPress()}
    >
      <ArtIcon name="earnings" title="" />
      {readText('earnings.title')}
    </button>
  );
};
