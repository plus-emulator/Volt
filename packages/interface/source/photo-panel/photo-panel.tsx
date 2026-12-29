import { readPhoto } from '@volt/world';
import { createSignal, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { LivePanelProps } from '../live-panels/live-panel-props.ts';
import { Panel } from '../panel/panel.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './photo-panel.module.css';

export const PhotoPanel = (props: LivePanelProps) => {
  const state = followSource(props.controls.room, (room) => room.wallFurniture.get(props.furnitureId)?.state ?? '');
  const [isMissing, setMissing] = createSignal(false);
  return (
    <Panel title="Photo" onClose={props.onClose}>
      <div class={styles['photo']}>
        <Show when={readPhoto(state())} fallback={<p>This photo is gone.</p>}>
          {(photo) => (
            <>
              <Show when={!isMissing()} fallback={<p>The hotel no longer has this picture.</p>}>
                <img
                  class={styles['image']}
                  src={photo().path}
                  alt={`Taken by ${photo().takenBy}`}
                  onError={() => setMissing(true)}
                />
              </Show>
              <div class={styles['origin']}>
                <span>{photo().takenAt?.toLocaleDateString()}</span>
                <Show when={photo().takenById > 0} fallback={<b>{photo().takenBy}</b>}>
                  <PushButton onPress={() => props.controls.profile.open(photo().takenById)}>
                    {photo().takenBy}
                  </PushButton>
                </Show>
              </div>
            </>
          )}
        </Show>
      </div>
    </Panel>
  );
};
