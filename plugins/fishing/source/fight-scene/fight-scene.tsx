import type { PluginApi } from '@volt/plugin-api';
import { createSignal } from 'solid-js';
import type { Fight } from '../fight.ts';
import type { FishPainter } from '../fish-painter.ts';
import { FishPicture } from '../fish-picture/fish-picture.tsx';
import { Float } from '../float/float.tsx';
import { followFight, followPointer } from '../follow-fight.ts';
import styles from './fight-scene.module.css';

interface FightSceneProps {
  readonly fight: Fight;
  readonly painter: FishPainter;
  readonly text: PluginApi['text'];
  readonly onEnd: (isCaught: boolean) => void;
}

const slide = (place: number): string => `translateX(${place * 100}%)`;

export const FightScene = (props: FightSceneProps) => {
  const { fight, text } = props;
  const { view } = fight;
  const [water, setWater] = createSignal<HTMLElement>();
  const moves: (() => void)[] = [];
  const move = (findTransform: () => string) => (element: HTMLElement) => {
    moves.push(() => {
      element.style.transform = findTransform();
    });
  };
  const drawMoves = (): void => {
    for (const drawMove of moves) drawMove();
  };
  const { hint, isLit } = followFight(fight, drawMoves, props.onEnd);

  followPointer(fight, water);

  return (
    <div class={styles['scene']} data-lit={isLit() ? '' : undefined}>
      <output>{text(`fight.${hint()}`)}</output>
      <div ref={setWater} class={styles['water']}>
        <div ref={move(() => slide(fight.light - view.zone / 2))} class={styles['track']}>
          <div class={styles['light']} style={{ 'inline-size': `${view.zone * 100}%` }}>
            <Float />
          </div>
        </div>
        <div ref={move(() => slide(fight.fish))} class={styles['track']}>
          <div ref={move(() => `translateX(-50%) scaleX(${fight.isFacingLeft ? -1 : 1})`)} class={styles['fish']}>
            <FishPicture look={{ ...view, pattern: 'Plain', colors: '' }} painter={props.painter} isShadow />
          </div>
        </div>
      </div>
      <div class={styles['meters']}>
        <span class={styles['meter']} title={text('fight.reel')}>
          <span ref={move(() => `scaleX(${fight.reel})`)} class={styles['reel']} />
        </span>
        <span class={styles['meter']} title={text('fight.strain')}>
          <span ref={move(() => `scaleX(${fight.strain})`)} class={styles['strain']} />
        </span>
      </div>
    </div>
  );
};
