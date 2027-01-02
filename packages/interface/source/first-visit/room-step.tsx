import { createSignal, For, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { ReadyButton } from './ready-button.tsx';
import styles from './room-step.module.css';

interface RoomStepProps {
  readonly locateImage: (path: string) => string;
  readonly onChoose: (roomType: string) => void;
}

const ROOM_TYPES = ['10', '11', '12'] as const;

export const RoomStep = (props: RoomStepProps) => {
  const readText = useWindowTexts();
  const [chosenType, setChosenType] = createSignal<(typeof ROOM_TYPES)[number]>('10');
  return (
    <section class={styles['step']}>
      <p class={styles['introduction']}>{readText('onboarding.room.information')}</p>
      <div class={styles['rooms']}>
        <For each={ROOM_TYPES}>
          {(roomType) => (
            <button
              class={styles['room']}
              type="button"
              aria-label={readText(`room.name.${roomType}`)}
              aria-pressed={chosenType() === roomType ? 'true' : 'false'}
              onClick={() => setChosenType(roomType)}
            >
              <img src={props.locateImage(`nux/nux_room_${roomType}_round.png`)} alt="" />
              <Show when={chosenType() === roomType}>
                <span class={styles['chosen']}>
                  <ArtIcon name="first-visit-chosen" title="✓" />
                </span>
              </Show>
            </button>
          )}
        </For>
      </div>
      <div class={styles['description']} aria-live="polite">
        <strong>{readText(`room.name.${chosenType()}`)}</strong>
        <p>{readText(`room.description.${chosenType()}`)}</p>
      </div>
      <div class={styles['select']}>
        <ReadyButton onPress={() => props.onChoose(chosenType())}>{readText('room.select')}</ReadyButton>
      </div>
    </section>
  );
};
