import { createSignal, type Element as SolidElement } from 'solid-js';
import { createLayer } from '../panel/create-layer.ts';
import { holdFocus } from '../panel/hold-focus.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './settings-frame.module.css';

export type SettingsSection = 'sound' | 'chat' | 'other' | 'words';

interface SettingsFrameProps {
  readonly name: SettingsSection;
  readonly title: string;
  readonly children: SolidElement;
  readonly onClose: () => void;
}

export const SettingsFrame = (props: SettingsFrameProps) => {
  const readText = useWindowTexts();
  const [frame, setFrame] = createSignal<HTMLElement | undefined>(undefined, { ownedWrite: true });
  const { layer, raise } = createLayer(frame);
  holdFocus(frame, () => props.onClose());
  return (
    <section
      ref={setFrame}
      class={styles['frame']}
      data-part="small-panel"
      data-name={props.name}
      tabindex={-1}
      aria-label={props.title}
      style={{ 'z-index': layer() }}
      onPointerDown={raise}
      onFocusIn={raise}
    >
      <h2 class={styles['title']}>{props.title}</h2>
      {props.children}
      <div class={styles['back']}>
        <PushButton onPress={() => props.onClose()}>{readText('widget.memenu.back')}</PushButton>
      </div>
    </section>
  );
};
