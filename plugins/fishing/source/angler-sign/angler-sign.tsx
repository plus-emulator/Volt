import type { PluginApi } from '@volt/plugin-api';
import { Match, Show, Switch } from 'solid-js';
import { describeWeight } from '../describe-weight.ts';
import type { FishFrame, FishPainter } from '../fish-painter.ts';
import { FishPicture } from '../fish-picture/fish-picture.tsx';
import { Float } from '../float/float.tsx';
import type { AnglerMessage, FishView } from '../generated/messages.ts';
import styles from './angler-sign.module.css';

interface AnglerSignProps {
  readonly angler: AnglerMessage;
  readonly fish: FishView | undefined;
  readonly painter: FishPainter;
  readonly text: PluginApi['text'];
}

const SIGN_FRAME: FishFrame = { size: 80, drawnScale: 2 };

export const AnglerSign = (props: AnglerSignProps) => (
  <div class={styles['sign']}>
    <Switch>
      <Match when={props.angler.phase === 'Waiting'}>
        <span class={styles['bobbing']}>
          <Float />
        </span>
      </Match>
      <Match when={props.angler.phase === 'Fighting'}>
        <strong class={styles['alarm']}>!</strong>
      </Match>
      <Match when={props.angler.phase === 'Escaped'}>
        <span class={styles['splash']} />
        <span class={styles['label']}>{props.text('escaped')}</span>
      </Match>
      <Match when={props.angler.phase === 'Caught'}>
        <Show when={props.fish}>
          {(fish) => (
            <>
              <span class={styles['picture']}>
                <FishPicture look={fish()} painter={props.painter} frame={SIGN_FRAME} />
              </span>
              <span class={styles['label']}>
                {fish().name} · {describeWeight(props.angler.grams)}
              </span>
            </>
          )}
        </Show>
      </Match>
    </Switch>
  </div>
);
