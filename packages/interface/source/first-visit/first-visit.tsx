import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import { useWindowTexts } from '../window-texts.tsx';
import '../window-foundation.css';
import styles from './first-visit.module.css';
import { RoomStep } from './room-step.tsx';
import { StyleStep } from './style-step.tsx';

interface FirstVisitProps {
  readonly controls: Pick<HotelControls, 'avatar' | 'figure' | 'firstVisit' | 'locateImage'>;
}

export const FirstVisit = (props: FirstVisitProps) => {
  loadPanelArt('first-visit');
  const readText = useWindowTexts();
  const { firstVisit } = props.controls;
  const isChoosingRoom = followSource(firstVisit.firstVisit, ({ step }) => step === 'room');
  const title = () => readText(isChoosingRoom() ? 'onboarding.choose.your.room' : 'onboarding.choose.your.style');
  return (
    <main class={styles['screen']} aria-label={title()}>
      <header class={styles['header']}>
        <ArtIcon name="first-visit-logo" title="" />
        <h1 class={styles['title']}>{title()}</h1>
      </header>
      <Show when={isChoosingRoom()} fallback={<StyleStep controls={props.controls} />}>
        <RoomStep locateImage={props.controls.locateImage} onChoose={firstVisit.commands.chooseRoom} />
      </Show>
    </main>
  );
};
