import { type PluginApi, PushButton } from '@volt/plugin-api';
import { Match, Show, Switch } from 'solid-js';
import type { FishingLine } from '../fishing-line.ts';
import { Float } from '../float/float.tsx';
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

const PromptText = (props: PromptTextProps) => (
  <span class={styles['text']}>
    <strong>{props.title}</strong>
    <span>{props.hint}</span>
  </span>
);

const CastButton = (props: Pick<LinePromptProps, 'hotel' | 'line'>) => {
  const { locateFile, text } = props.hotel;
  const { cast, state } = props.line;
  return (
    <button class={styles['prompt']} type="button" disabled={state().phase === 'casting'} onClick={() => void cast()}>
      <img src={locateFile('img/icon.png')} alt="" />
      <PromptText title={text('cast')} hint={text('cast.hint')} />
    </button>
  );
};

interface StrikeButtonProps extends Pick<LinePromptProps, 'hotel' | 'line'> {
  readonly milliseconds: number;
}

const StrikeButton = (props: StrikeButtonProps) => {
  const { text } = props.hotel;
  return (
    <button class={styles['bite']} type="button" onClick={() => void props.line.strike()}>
      <PromptText title={text('bite')} hint={text('bite.hint')} />
      <span class={styles['timer']} style={{ 'animation-duration': `${props.milliseconds}ms` }} />
    </button>
  );
};

export const LinePrompt = (props: LinePromptProps) => {
  const { chatField, text } = props.hotel;
  const { isNearWater, reelIn, state } = props.line;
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
            <PushButton onPress={props.onOpenBucket}>{text('bucket')}</PushButton>
          </Match>
          <Match when={state().phase === 'waiting'}>
            <output class={styles['prompt']}>
              <Float />
              <PromptText title={text('waiting')} hint={text('waiting.hint')} />
            </output>
            <PushButton onPress={reelIn}>{text('reel_in')}</PushButton>
          </Match>
          <Match when={strikeTime()}>
            {(milliseconds) => <StrikeButton {...props} milliseconds={milliseconds()} />}
          </Match>
          <Match when={missedReason()}>
            {(reason) => <output class={styles['prompt']}>{text(`error.${reason()}`)}</output>}
          </Match>
        </Switch>
      </div>
    </Show>
  );
};
