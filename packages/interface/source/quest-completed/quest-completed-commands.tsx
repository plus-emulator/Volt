import type { Quest } from '@volt/world';
import { Show } from 'solid-js';
import type { LinkControls } from '../link-controls.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import type { ProgressControls } from '../progress-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { SHOP_LINK_KEYS } from './currency-keys.ts';
import { findPaidReward } from './find-paid-reward.ts';
import styles from './quest-completed-dialog.module.css';

interface QuestCompletedCommandsProps {
  readonly quest: Quest;
  readonly isCampaignFinished: boolean;
  readonly controls: ProgressControls;
  readonly links: LinkControls;
}

const QUESTS_LINK = 'quests';
const SHOP_LINK = 'catalog/open';

export const QuestCompletedCommands = (props: QuestCompletedCommandsProps) => {
  const text = useWindowTexts();
  const shopLinkKey = () => SHOP_LINK_KEYS.get(findPaidReward(props.quest)?.pointsType ?? -1);
  const showMoreQuests = (): void => {
    props.controls.progress.dismissFinishedQuest();
    props.links.follow(QUESTS_LINK);
  };
  return (
    <div class={styles['commands']}>
      <Show
        when={props.isCampaignFinished}
        fallback={
          <>
            <Show when={shopLinkKey()}>
              {(key) => (
                <span class={styles['shopLink']}>
                  <LinkButton onPress={() => props.links.follow(SHOP_LINK)}>{text(key())}</LinkButton>
                </span>
              )}
            </Show>
            <span class={styles['nextQuest']}>
              <PushButton onPress={props.controls.commands.startNextQuest}>{text('quests.completed.next')}</PushButton>
            </span>
          </>
        }
      >
        <span class={styles['moreQuests']}>
          <PushButton onPress={showMoreQuests}>{text('quests.campaigncompleted.more')}</PushButton>
        </span>
      </Show>
    </div>
  );
};
