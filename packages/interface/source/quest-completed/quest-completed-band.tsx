import type { Quest } from '@volt/world';
import { Show } from 'solid-js';
import { HotelPicture } from '../hotel-picture/hotel-picture.tsx';
import { readPlainText } from '../read-plain-text.ts';
import { StyledText } from '../styled-text/styled-text.tsx';
import { findPointsName } from '../currency.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { findPaidReward } from './find-paid-reward.ts';
import { Twinkles } from './twinkles.tsx';
import styles from './quest-completed-dialog.module.css';

interface QuestCompletedBandProps {
  readonly quest: Quest;
  readonly isCampaignFinished: boolean;
  readonly completion: string;
  readonly locateImage: (path: string) => string;
}

export const QuestCompletedBand = (props: QuestCompletedBandProps) => {
  const text = useWindowTexts();
  const picture = (path: string) => <HotelPicture class={styles['picture']} url={props.locateImage(path)} />;
  return (
    <div class={styles['band']}>
      <div class={styles['pictures']} data-campaign={props.isCampaignFinished ? '' : undefined}>
        <Show when={props.isCampaignFinished} fallback={picture('Quests/quest_doneicon.png')}>
          {picture('Quests/ach_receive_star.png')}
          {picture(`Quests/${props.quest.category}.png`)}
          <Twinkles locateImage={props.locateImage} />
        </Show>
      </div>
      <div class={styles['words']}>
        <h3 class={styles['congratulation']}>
          {text(`quests.completed.${props.isCampaignFinished ? 'campaign' : 'quest'}.caption`)}
        </h3>
        <p class={styles['description']}>{readPlainText(props.completion)}</p>
        <Show when={findPaidReward(props.quest)}>
          {(reward) => (
            <p class={styles['reward']}>
              <StyledText
                name="quests.completed.reward"
                values={{ amount: reward().amount, currencyname: findPointsName(reward().pointsType) }}
              />
            </p>
          )}
        </Show>
      </div>
    </div>
  );
};
