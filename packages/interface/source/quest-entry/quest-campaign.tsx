import type { Quest } from '@volt/world';
import { HotelPicture } from '../hotel-picture/hotel-picture.tsx';
import styles from './quest-campaign.module.css';

interface QuestCampaignProps {
  readonly title: string;
  readonly pictureUrl: string;
  readonly quest: Quest | undefined;
}

const describeCount = (quest: Quest | undefined): string =>
  quest === undefined ? '✓' : `${quest.finishedCount}/${quest.questCount}`;

const findStage = (quest: Quest | undefined): string => {
  if (quest === undefined) return 'finished';
  return quest.finishedCount > 0 ? 'begun' : 'waiting';
};

export const QuestCampaign = (props: QuestCampaignProps) => (
  <div class={styles['campaign']}>
    <strong class={styles['title']}>{props.title}</strong>
    <HotelPicture class={styles['picture']} url={props.pictureUrl} />
    <span class={styles['count']} data-stage={findStage(props.quest)}>
      {describeCount(props.quest)}
    </span>
  </div>
);
