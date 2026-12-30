import type { Quest } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { StyledText } from '../styled-text/styled-text.tsx';
import { findPointsName } from '../currency.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { REWARD_KEYS } from './currency-keys.ts';
import { findPaidReward } from './find-paid-reward.ts';
import styles from './quest-completed-dialog.module.css';

interface QuestCompletedBandProps {
  readonly quest: Quest;
  readonly isCampaignFinished: boolean;
  readonly completion: string;
  readonly locateImage: (path: string) => string;
}

export const QuestCompletedBand = (props: QuestCompletedBandProps) => {
  const text = useWindowTexts();
  const [missingPictures, setMissingPictures] = createSignal<ReadonlySet<string>>(new Set());
  const picture = (path: string) => {
    const source = props.locateImage(path);
    return (
      <Show when={!missingPictures().has(source)}>
        <img
          class={styles['picture']}
          src={source}
          alt=""
          onError={() => setMissingPictures((missing) => new Set(missing).add(source))}
        />
      </Show>
    );
  };
  return (
    <div class={styles['band']}>
      <div class={styles['pictures']}>
        <Show when={props.isCampaignFinished} fallback={picture('Quests/quest_doneicon.png')}>
          {picture('Quests/ach_receive_star.png')}
          {picture(`Quests/${props.quest.category}.png`)}
        </Show>
      </div>
      <div class={styles['words']}>
        <h3 class={styles['congratulation']}>
          {text(`quests.completed.${props.isCampaignFinished ? 'campaign' : 'quest'}.caption`)}
        </h3>
        <p class={styles['description']}>{props.completion}</p>
        <Show when={findPaidReward(props.quest)}>
          {(reward) => (
            <p class={styles['reward']}>
              <StyledText
                name={REWARD_KEYS.get(reward().pointsType) ?? 'quests.completed.reward'}
                values={{ amount: reward().amount, currencyname: findPointsName(reward().pointsType) }}
              />
            </p>
          )}
        </Show>
      </div>
    </div>
  );
};
