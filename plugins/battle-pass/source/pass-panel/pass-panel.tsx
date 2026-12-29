import type { PluginApi } from '@volt/plugin-api';
import { createMemo, Loading, Show } from 'solid-js';
import { PassHeader } from '../pass-header/pass-header.tsx';
import type { SeasonPass } from '../season-pass.ts';
import { TierTrack } from '../tier-track/tier-track.tsx';
import styles from './pass-panel.module.css';

interface PassPanelProps {
  readonly pass: SeasonPass;
  readonly hotel: PluginApi;
}

export const PassPanel = (props: PassPanelProps) => {
  const describe = createMemo(() => props.hotel.loadRewardDescriber());
  return (
    <Loading>
      <Show when={props.pass.news()}>
        {(news) => (
          <Show when={news().season.id > 0} fallback={<p class={styles['empty']}>{props.hotel.text('none')}</p>}>
            <div class={styles['pass']}>
              <PassHeader {...news()} pass={props.pass} describe={describe()} hotel={props.hotel} />
              <TierTrack {...news()} pass={props.pass} describe={describe()} hotel={props.hotel} />
            </div>
          </Show>
        )}
      </Show>
    </Loading>
  );
};
