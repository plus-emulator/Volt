import type { Quest } from '@volt/world';
import { For } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { HotelPicture } from '../hotel-picture/hotel-picture.tsx';
import type { ProgressText } from '../progress-controls.ts';
import { findQuestImagePath } from '../quest-card/find-quest-image-path.ts';
import { QuestTracker } from '../quest-card/quest-tracker.tsx';
import styles from './finished-quest-tracker.module.css';

interface FinishedQuestTrackerProps {
  readonly quest: Quest;
  readonly description: ProgressText;
  readonly controls: Pick<HotelControls, 'locateImage'>;
}

const CHECK_PICTURES = [1, 2, 3, 4, 5, 6, 4];
const MILLISECONDS_PER_PICTURE = 80;

export const FinishedQuestTracker = (props: FinishedQuestTrackerProps) => (
  <QuestTracker
    quest={props.quest}
    description={props.description}
    pictureUrl={props.controls.locateImage(findQuestImagePath(props.quest))}
    mark={
      <For each={CHECK_PICTURES}>
        {(picture, index) => (
          <HotelPicture
            class={styles['check']}
            url={props.controls.locateImage(`Quests/checkanim${picture}.png`)}
            delay={index() * MILLISECONDS_PER_PICTURE}
          />
        )}
      </For>
    }
  />
);
