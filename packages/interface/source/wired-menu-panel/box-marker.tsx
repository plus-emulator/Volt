import { readPick, type WiredSubject } from '@volt/world';
import { createEffect, createMemo, createSignal } from 'solid-js';
import { hasSameItems } from '../has-same-items.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWiredTexts } from '../wired-texts.tsx';
import styles from './inspection-page.module.css';

interface BoxMarkerProps {
  readonly controls: Pick<HotelControls, 'locateImage' | 'picking'>;
  readonly boxIds: readonly number[];
  readonly subject: WiredSubject;
}

const NO_BOXES: readonly number[] = [];

export const BoxMarker = (props: BoxMarkerProps) => {
  const text = useWiredTexts();
  const { locateImage, picking } = props.controls;
  const [markedSubject, setMarkedSubject] = createSignal<WiredSubject>();
  const isMarking = () => markedSubject() === props.subject;
  const marked = createMemo(() => (isMarking() ? props.boxIds : NO_BOXES), { equals: hasSameItems });
  createEffect(marked, (boxIds) => picking.highlight(boxIds.map(readPick), 'marked'));
  return (
    <span class={styles['mark']}>
      <PushButton
        label={text('wiredmenu.inspection.highlight_wireds')}
        isDisabled={props.boxIds.length === 0}
        isPressed={isMarking()}
        onPress={() => setMarkedSubject(isMarking() ? undefined : props.subject)}
      >
        <img src={locateImage('catalogue/icon_80.png')} alt="" />
      </PushButton>
    </span>
  );
};
