import type { Quest } from '@volt/world';
import { Show } from 'solid-js';
import { LinkButton } from '../link-button/link-button.tsx';
import { LookButton } from '../look-button/look-button.tsx';
import type { ProgressControls } from '../progress-controls.ts';
import { RewardOffer } from '../reward-offer/reward-offer.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './quest-entry.module.css';

interface QuestCommandsProps {
  readonly quest: Quest;
  readonly controls: ProgressControls;
}

export const QuestCommands = (props: QuestCommandsProps) => {
  const text = useWindowTexts();
  return (
    <>
      <span class={styles['reward']}>
        {text('quests.list.rewardcaption')}
        <strong>
          <RewardOffer rewards={[props.quest.reward]} status="ahead" controls={props.controls} />
        </strong>
      </span>
      <Show
        when={props.quest.isActive}
        fallback={
          <span class={styles['accept']}>
            <LookButton look="thick" onPress={() => props.controls.commands.startQuest(props.quest.id)}>
              {text('quests.list.accept')}
            </LookButton>
          </span>
        }
      >
        <span class={styles['cancel']}>
          <LinkButton onPress={() => props.controls.commands.cancelQuest(props.quest.id)}>
            {text('quests.list.reject')}
          </LinkButton>
        </span>
      </Show>
    </>
  );
};
