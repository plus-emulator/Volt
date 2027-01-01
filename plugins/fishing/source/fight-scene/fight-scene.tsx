import type { PluginApi } from '@volt/plugin-api';
import { createSignal } from 'solid-js';
import type { Fight } from '../fight.ts';
import type { FishFrame, FishPainter } from '../fish-painter.ts';
import { FishPicture } from '../fish-picture/fish-picture.tsx';
import { Float } from '../float/float.tsx';
import { followFight, followPointer } from '../follow-fight.ts';
import gameLook from '../game-look/game-look.module.css';
import { IS_PHONE } from '../phone-corner/phone-corner.tsx';
import styles from './fight-scene.module.css';

interface FightSceneProps {
  readonly fight: Fight;
  readonly painter: FishPainter;
  readonly text: PluginApi['text'];
  readonly onEnd: (isCaught: boolean) => void;
}

interface MeterProps {
  readonly title: string;
  readonly isStrain?: boolean;
  readonly onReady: (fill: HTMLElement) => void;
}

const FIGHT_FRAME: FishFrame = { size: 40, drawnScale: 2 };

const slide = (place: number): string => `translateX(round(${place * 100}%, 1px))`;

const Meter = (props: MeterProps) => (
  <span class={[styles['meter'], props.isStrain && styles['strain']]} title={props.title}>
    <span class={styles['groove']}>
      <span ref={props.onReady} class={styles['fill']} />
    </span>
  </span>
);

const ShadowFish = (props: Pick<FightSceneProps, 'fight' | 'painter'>) => (
  <span class={styles['swimming']}>
    <FishPicture
      look={{ ...props.fight.view, pattern: 'Plain', colors: '' }}
      painter={props.painter}
      frame={FIGHT_FRAME}
      isShadow
    />
  </span>
);

export const FightScene = (props: FightSceneProps) => {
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
  const { hint, isDashing, isLit } = followFight(props.fight, drawMoves, props.onEnd);

  followPointer(props.fight, IS_PHONE ? () => document.documentElement : water);

  return (
    <div
      class={[styles['scene'], gameLook['bubble']]}
      data-lit={isLit() ? '' : undefined}
      data-dash={isDashing() ? '' : undefined}
    >
      <output class={[styles['hint'], gameLook['title']]} data-hint={hint()}>
        {props.text(`fight.${hint()}`)}
      </output>
      <div ref={setWater} class={styles['water']}>
        <div ref={move(() => slide(props.fight.light - props.fight.view.zone / 2))} class={styles['track']}>
          <div class={styles['light']} style={{ 'inline-size': `${props.fight.view.zone * 100}%` }}>
            <span class={styles['float']}>
              <Float />
            </span>
          </div>
        </div>
        <div ref={move(() => slide(props.fight.fish))} class={styles['track']}>
          <div ref={move(() => `translateX(-50%) scaleX(${props.fight.isFacingLeft ? -1 : 1})`)} class={styles['fish']}>
            <ShadowFish fight={props.fight} painter={props.painter} />
          </div>
        </div>
      </div>
      <div class={styles['meters']}>
        <Meter title={props.text('fight.reel')} onReady={move(() => `scaleX(${props.fight.reel})`)} />
        <Meter title={props.text('fight.strain')} isStrain onReady={move(() => `scaleX(${props.fight.strain})`)} />
      </div>
    </div>
  );
};
