import { createSignal, Show } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import { ModalCard } from '../modal-card/modal-card.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { useWiredTexts } from '../wired-texts.tsx';
import styles from './link-panel.module.css';

interface OwnRoomFieldProps {
  readonly isHearingOwnRoom: boolean;
  readonly hasNetwork: boolean;
  readonly onChange: (isHearingOwnRoom: boolean) => void;
}

export const OwnRoomField = (props: OwnRoomFieldProps) => {
  const text = useWiredTexts();
  const [isExplaining, setIsExplaining] = createSignal(false);
  const change = (isHearingOwnRoom: boolean): void => {
    props.onChange(isHearingOwnRoom);
    setIsExplaining(isHearingOwnRoom && !props.hasNetwork);
  };
  return (
    <div class={styles['receiving']}>
      <CheckField title={text('wiredlink.receive')} isChecked={props.isHearingOwnRoom} onChange={change} />
      <Show when={isExplaining()}>
        <ModalCard
          title={text('wiredlink.receive.local.title')}
          text={text('wiredlink.receive.local.info').replaceAll('<br>', '\n')}
          onClose={() => setIsExplaining(false)}
        >
          {(close) => <PushButton onPress={close}>{text('generic.ok')}</PushButton>}
        </ModalCard>
      </Show>
    </div>
  );
};
