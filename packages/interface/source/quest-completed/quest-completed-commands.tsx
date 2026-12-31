import type { Quest } from '@volt/world';
import { Show } from 'solid-js';
import type { LinkControls } from '../link-controls.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import type { ProgressControls } from '../progress-controls.ts';
import { LookButton } from '../look-button/look-button.tsx';
import { findPointsName } from '../currency.ts';
import { useWindowTexts } from '../window-texts.tsx';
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
            <Show when={findPaidReward(props.quest)}>
              {(reward) => (
                <span class={styles['shopLink']}>
                  <LinkButton onPress={() => props.links.follow(SHOP_LINK)}>
                    {text('quests.completed.cataloglink', {
                      currencyname: findPointsName(reward().pointsType),
                    })}
                  </LinkButton>
                </span>
              )}
            </Show>
            <span class={styles['nextQuest']}>
              <LookButton look="thick" onPress={props.controls.commands.startNextQuest}>
                {text('quests.completed.next')}
              </LookButton>
            </span>
          </>
        }
      >
        <span class={styles['moreQuests']}>
          <LookButton look="thick" onPress={showMoreQuests}>
            {text('quests.campaigncompleted.more')}
          </LookButton>
        </span>
      </Show>
    </div>
  );
};
