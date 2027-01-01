import type { PluginApi } from '@volt/plugin-api';
import { Show } from 'solid-js';
import { PassTicket } from '../pass-ticket/pass-ticket.tsx';
import type { SeasonPass } from '../season-pass.ts';
import { measureProgress } from '../tier-rules.ts';
import styles from './season-bar.module.css';

interface SeasonBarProps {
  readonly pass: SeasonPass;
  readonly hotel: PluginApi;
  readonly onOpen: () => void;
}

export const SeasonBar = (props: SeasonBarProps) => {
  const { text } = props.hotel;
  const runningNews = () => {
    const news = props.pass.news();
    return news && news.season.id > 0 ? news : undefined;
  };
  return (
    <Show when={runningNews()}>
      {(news) => {
        const measured = () => measureProgress(news().season, news().progress);
        const hasGoldPass = () => news().progress.goldPass;
        return (
          <button
            class={styles['bar']}
            type="button"
            title={text('title')}
            data-gold={hasGoldPass() ? '' : undefined}
            onClick={() => props.onOpen()}
          >
            <PassTicket track={hasGoldPass() ? 'Gold' : 'Free'} width={32} />
            <span class={styles['names']}>
              {text('title')}
              <span class={styles['tier']}>{text('tier', { level: news().progress.level })}</span>
            </span>
            <span class={styles['track']}>
              <progress class={styles['progress']} value={measured().gained} max={measured().needed} />
            </span>
          </button>
        );
      }}
    </Show>
  );
};
