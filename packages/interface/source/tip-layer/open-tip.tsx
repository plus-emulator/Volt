import { createSignal } from 'solid-js';
import { followLandmark } from '../follow-landmark.ts';
import type { Landmark } from '../landmarks.ts';
import { loadPanelArt } from '../panel-art.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './tip-layer.module.css';

interface OpenTipProps {
  readonly landmark: Landmark;
  readonly text: string;
  readonly hasNext: boolean;
  readonly onClose: () => void;
}

export const OpenTip = (props: OpenTipProps) => {
  const readText = useWindowTexts();
  const [layer, setLayer] = createSignal<HTMLElement | undefined>(undefined, { ownedWrite: true });
  const side = followLandmark(() => props.landmark, {
    anchorName: '--tip',
    onFound: (button) => layer()?.showPopover({ source: button }),
    onMissing: () => props.onClose(),
  });
  loadPanelArt('tips');
  return (
    <section
      ref={setLayer}
      class={styles['layer']}
      popover="auto"
      aria-label={props.text}
      onToggle={({ newState }) => {
        if (newState === 'closed') props.onClose();
      }}
    >
      <button
        class={styles['hole']}
        type="button"
        tabindex={-1}
        aria-label={readText('generic.ok')}
        onClick={() => props.onClose()}
      />
      <div class={styles['bubble']} data-side={side()}>
        <p>{props.text}</p>
        <PushButton isMainAction onPress={() => props.onClose()}>
          {readText(props.hasNext ? 'generic.ok' : 'alert.close.button')}
        </PushButton>
      </div>
      <span class={styles['pointer']} data-side={side()} />
    </section>
  );
};
