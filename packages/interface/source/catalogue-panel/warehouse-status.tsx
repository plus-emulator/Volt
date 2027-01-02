import { For, Show } from 'solid-js';
import type { WarehouseControls } from '../catalogue-controls.ts';
import { createCountdown } from '../create-countdown.ts';
import { followSource } from '../follow-source.ts';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { type TextReader, useWindowTexts } from '../window-texts.tsx';
import styles from './page-header.module.css';

const SECONDS_PER_UNIT = [
  ['days', 86_400],
  ['hours', 3600],
  ['minutes', 60],
] as const;

const describeTimeLeft = (readText: TextReader, seconds: number): string => {
  const [unit, duration] = SECONDS_PER_UNIT.find(([, length]) => seconds >= length) ?? SECONDS_PER_UNIT[2];
  return readText(`friendlytime.${unit}`, { amount: Math.ceil(seconds / duration) });
};

interface StatusLineProps {
  readonly name: WindowTextKey;
  readonly values: Readonly<Record<string, string | number>>;
}

const StatusLine = (props: StatusLineProps) => {
  const readText = useWindowTexts();
  return (
    <span>
      <For each={readText(props.name).split('%')}>
        {(piece) => {
          const value = () => props.values[piece.toLowerCase()];
          return (
            <Show when={value() !== undefined} fallback={piece}>
              <strong>{value()}</strong>
            </Show>
          );
        }}
      </For>
    </span>
  );
};

export const WarehouseStatus = (props: { readonly controls: WarehouseControls }) => {
  const readText = useWindowTexts();
  const { warehouse } = props.controls;
  const limit = followSource(warehouse, (source) => source.limit);
  const placedCount = followSource(warehouse, (source) => source.placedCount);
  const memberSeconds = createCountdown(followSource(warehouse, ({ membershipEndsAt }) => membershipEndsAt));
  const graceSeconds = createCountdown(followSource(warehouse, ({ graceEndsAt }) => graceEndsAt));
  const secondsLeft = () => memberSeconds() || graceSeconds();
  const status = () => {
    if (memberSeconds() > 0) return readText('builder.header.status.member');
    return readText(graceSeconds() > 0 ? 'builder.header.status.grace' : 'builder.header.status.trial');
  };
  return (
    <>
      <h3 class={[styles['title'], styles['statusTitle']]}>
        {readText('builder.header.title', { bcstatus: status() })}
      </h3>
      <div class={[styles['text'], styles['status']]}>
        <StatusLine
          name="builder.header.status.membership"
          values={{ duration: secondsLeft() > 0 ? describeTimeLeft(readText, secondsLeft()) : status() }}
        />
        <StatusLine name="builder.header.status.limit" values={{ count: placedCount(), limit: limit() }} />
      </div>
    </>
  );
};
