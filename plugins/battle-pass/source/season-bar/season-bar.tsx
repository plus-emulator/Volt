import type { PluginApi } from '@volt/plugin-api';
import { Show } from 'solid-js';
import type { SeasonPass } from '../season-pass.ts';
import { measureProgress } from '../tier-rules.ts';
import styles from './season-bar.module.css';

interface SeasonBarProps {
  readonly pass: SeasonPass;
  readonly hotel: PluginApi;
  readonly onOpen: () => void;
}

export const SeasonBar = (props: SeasonBarProps) => {
  const runningNews = () => {
    const news = props.pass.news();
    return news && news.season.id > 0 ? news : undefined;
  };
  return (
    <Show when={runningNews()}>
      {(news) => {
        const measured = () => measureProgress(news().season, news().progress);
        return (
          <button
            class={[styles['bar'], news().progress.goldPass && styles['gold']]}
            type="button"
            title={props.hotel.text('title')}
            onClick={() => props.onOpen()}
          >
            {props.hotel.text('tier', { level: news().progress.level })}
            <progress class={styles['progress']} value={measured().gained} max={measured().needed} />
          </button>
        );
      }}
    </Show>
  );
};
