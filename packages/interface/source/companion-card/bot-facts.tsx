import type { Avatar } from '@volt/world';
import { Loading, Show } from 'solid-js';
import { FigureImage } from '../figure-image/figure-image.tsx';
import type { RoomView } from '../room-view.ts';
import styles from './companion-card.module.css';

interface BotFactsProps {
  readonly bot: Avatar;
  readonly loadFigureImage: RoomView['loadFigureImage'];
  readonly locateBadge: (code: string) => string;
}

const BOT_BADGE = 'BOT';

export const BotFacts = (props: BotFactsProps) => (
  <>
    <div class={styles['looks']}>
      <span class={styles['portrait']}>
        <Loading>
          <FigureImage avatar={props.bot} loadFigureImage={props.loadFigureImage} />
        </Loading>
      </span>
      <img class={styles['badge']} src={props.locateBadge(BOT_BADGE)} alt="Bot badge" decoding="async" />
    </div>
    <div class={styles['words']}>
      <p>{props.bot.motto}</p>
      <Show when={props.bot.owner}>{(owner) => <p>Owner: {owner().name}</p>}</Show>
    </div>
  </>
);
