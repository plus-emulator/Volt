import type { PluginApi } from '@volt/plugin-api';
import { createMemo, Show } from 'solid-js';
import { PassHeader } from '../pass-header/pass-header.tsx';
import { PassTicket } from '../pass-ticket/pass-ticket.tsx';
import { SeasonBanner } from '../season-banner/season-banner.tsx';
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
    <Show when={props.pass.news()}>
      {(news) => (
        <Show
          when={news().season.id > 0}
          fallback={
            <p class={styles['empty']}>
              <PassTicket track="Gold" width={64} />
              {props.hotel.text('none')}
            </p>
          }
        >
          <div class={styles['pass']}>
            <SeasonBanner season={news().season} hotel={props.hotel} />
            <PassHeader {...news()} pass={props.pass} describe={describe()} hotel={props.hotel} />
            <TierTrack {...news()} pass={props.pass} describe={describe()} hotel={props.hotel} />
          </div>
        </Show>
      )}
    </Show>
  );
};
