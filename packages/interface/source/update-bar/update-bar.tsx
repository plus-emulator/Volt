import { Show } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import type { UpdateControls, UpdateNotice } from '../update-controls.ts';
import styles from './update-bar.module.css';

interface UpdateBarProps {
  readonly controls: UpdateControls;
  readonly notice: UpdateNotice;
}

const describeUpdate = ({ isReady, pluginNames }: UpdateNotice, canReload: boolean): string => {
  const [name] = pluginNames.length === 1 ? pluginNames : [];
  if (!isReady) {
    return name === undefined
      ? 'Parts of the hotel are being updated. They will be back in a few minutes.'
      : `${name} is being updated. It will be back in a few minutes.`;
  }
  if (name === undefined) {
    return canReload ? 'There is a new version. Reload to get it.' : 'Open the hotel again to get the new version.';
  }
  return canReload
    ? `${name} was updated. Reload to use it again.`
    : `${name} was updated. Open the hotel again to use it.`;
};

export const UpdateBar = (props: UpdateBarProps) => {
  const reload = () => (props.notice.isReady ? props.controls.onReload : undefined);
  return (
    <output class={styles['bar']}>
      <span>{describeUpdate(props.notice, props.controls.onReload !== undefined)}</span>
      <span class={styles['buttons']}>
        <Show when={reload()} keyed>
          {(onReload) => (
            <PushButton isMainAction onPress={onReload}>
              Reload
            </PushButton>
          )}
        </Show>
        <PushButton onPress={() => props.controls.onClose()}>{props.notice.isReady ? 'Later' : 'OK'}</PushButton>
      </span>
    </output>
  );
};
