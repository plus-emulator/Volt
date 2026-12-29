import type { Quest } from '@volt/world';
import { Show } from 'solid-js';
import { describeTimeUntil } from '../describe-time.ts';
import { ProgressBar } from '../progress-bar/progress-bar.tsx';
import type { ProgressControls, ProgressDescriber } from '../progress-controls.ts';
import { ProgressRow } from '../progress-row/progress-row.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { RewardOffer } from '../reward-offer/reward-offer.tsx';

interface QuestRowProps {
  readonly quest: Quest;
  readonly describe: ProgressDescriber;
  readonly controls: ProgressControls;
}

const QUESTS_WITH_FOUR_PICTURES: ReadonlySet<string> = new Set([
  'MOVEITEM',
  'ENTEROTHERSROOM',
  'CHANGEFIGURE',
  'FINDLIFEGUARDTOWER',
  'SCRATCHAPET',
]);

const nameImage = ({ category, imageVersion, name }: Quest): string => {
  const firstPicture = QUESTS_WITH_FOUR_PICTURES.has(name) ? '_a' : '';
  const pictureName = `${category}_${name}${imageVersion}${firstPicture}`;
  return `Quests/${pictureName.toLowerCase()}.png`;
};

export const QuestRow = (props: QuestRowProps) => {
  const description = () => props.describe(`quests.${props.quest.category}.${props.quest.name}`);
  const describePlace = (): string => {
    const { category, endsAt, finishedCount, questCount } = props.quest;
    const place = `${props.describe(`quests.${category}`).title}, ${finishedCount} of ${questCount} finished`;
    return endsAt === undefined ? place : `${place}, ends ${describeTimeUntil(endsAt)}`;
  };
  return (
    <ProgressRow
      iconUrl={props.controls.locateImage(nameImage(props.quest))}
      title={description().title}
      text={props.quest.isActive ? description().hint || description().text : description().text}
      note={describePlace()}
      bar={
        <Show when={props.quest.isActive}>
          <ProgressBar label={description().title} progress={props.quest.progress} goal={props.quest.goal} />
        </Show>
      }
    >
      <RewardOffer rewards={[props.quest.reward]} status="ahead" controls={props.controls} />
      <Show
        when={props.quest.isActive}
        fallback={<PushButton onPress={() => props.controls.commands.startQuest(props.quest.id)}>Start</PushButton>}
      >
        <PushButton onPress={() => props.controls.commands.cancelQuest(props.quest.id)}>Cancel</PushButton>
      </Show>
    </ProgressRow>
  );
};
