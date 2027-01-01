import type { PluginApi } from '@volt/plugin-api';
import { Match, Show, Switch } from 'solid-js';
import type { FishingLine } from '../fishing-line.ts';
import { Float } from '../float/float.tsx';
import gameLook from '../game-look/game-look.module.css';
import styles from './line-prompt.module.css';

interface LinePromptProps {
  readonly line: FishingLine;
  readonly hotel: PluginApi;
  readonly onOpenBucket: () => void;
}

interface PromptTextProps {
  readonly title: string;
  readonly hint: string;
}

interface StrikeButtonProps extends Pick<LinePromptProps, 'hotel' | 'line'> {
  readonly milliseconds: number | undefined;
}

const PromptText = (props: PromptTextProps) => (
  <span class={styles['text']}>
    <strong class={[styles['title'], gameLook['outlined']]}>{props.title}</strong>
    <span class={styles['hint']}>{props.hint}</span>
  </span>
);

const CastButton = (props: Pick<LinePromptProps, 'hotel' | 'line'>) => {
  const { locateFile, text } = props.hotel;
  const { cast, state } = props.line;
  return (
    <button class={styles['prompt']} type="button" disabled={state().phase === 'casting'} onClick={() => void cast()}>
      <img class={styles['icon']} src={locateFile('img/icon.png')} alt="" />
      <PromptText title={text('cast')} hint={text('cast.hint')} />
    </button>
  );
};

const WaitingLine = (props: Pick<LinePromptProps, 'hotel' | 'line'>) => {
  const { text } = props.hotel;
  return (
    <div class={styles['prompt']}>
      <span class={styles['ripples']}>
        <Float />
      </span>
      <output>
        <PromptText title={text('waiting')} hint={text('waiting.hint')} />
      </output>
      <button class={styles['action']} type="button" onClick={props.line.reelIn}>
        {text('reel_in')}
      </button>
    </div>
  );
};

const StrikeButton = (props: StrikeButtonProps) => {
  const { text } = props.hotel;
  return (
    <button
      class={[styles['prompt'], styles['bite']]}
      type="button"
      disabled={props.milliseconds === undefined}
      onClick={() => void props.line.strike()}
    >
      <span class={styles['alarm']} aria-hidden="true">
        !
      </span>
      <PromptText title={text('bite')} hint={text('bite.hint')} />
      <Show when={props.milliseconds}>
        {(milliseconds) => <span class={styles['timer']} style={{ 'animation-duration': `${milliseconds()}ms` }} />}
      </Show>
    </button>
  );
};

export const LinePrompt = (props: LinePromptProps) => {
  const { chatField, text } = props.hotel;
  const { isNearWater, state } = props.line;
  const canCast = (): boolean => isNearWater() && ['resting', 'casting', 'caught'].includes(state().phase);
  const strikeTime = (): number | undefined => {
    const line = state();
    return line.phase === 'biting' ? line.strikeMilliseconds : undefined;
  };
  const missedReason = (): string | undefined => {
    const line = state();
    return line.phase === 'missed' ? line.reason : undefined;
  };

  return (
    <Show when={!chatField.text().startsWith(':')}>
      <div class={styles['row']}>
        <Switch>
          <Match when={canCast()}>
            <CastButton {...props} />
            <button class={styles['action']} type="button" onClick={props.onOpenBucket}>
              {text('bucket')}
            </button>
          </Match>
          <Match when={state().phase === 'waiting'}>
            <WaitingLine {...props} />
          </Match>
          <Match when={['biting', 'striking'].includes(state().phase)}>
            <StrikeButton {...props} milliseconds={strikeTime()} />
          </Match>
          <Match when={missedReason()}>
            {(reason) => (
              <output class={[styles['prompt'], styles['missed']]}>
                <strong class={[styles['title'], gameLook['outlined']]}>{text(`error.${reason()}`)}</strong>
              </output>
            )}
          </Match>
        </Switch>
      </div>
    </Show>
  );
};
