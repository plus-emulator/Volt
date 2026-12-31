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

const StatusLine = (props: { readonly name: WindowTextKey; readonly value: string }) => {
  const readText = useWindowTexts();
  return (
    <span>
      {readText(props.name).split('%')[0]}
      <strong>{props.value}</strong>
    </span>
  );
};

export const WarehouseStatus = (props: { readonly controls: WarehouseControls }) => {
  const readText = useWindowTexts();
  const { warehouse } = props.controls;
  const limit = followSource(warehouse, (source) => source.limit);
  const placedCount = followSource(warehouse, (source) => source.placedCount);
  const secondsLeft = createCountdown(followSource(warehouse, ({ membershipEndsAt }) => membershipEndsAt));
  const status = () => readText(secondsLeft() > 0 ? 'builder.header.status.member' : 'builder.header.status.trial');
  return (
    <>
      <h3 class={styles['title']}>{readText('builder.header.title', { bcstatus: status() })}</h3>
      <div class={[styles['text'], styles['status']]}>
        <StatusLine
          name="builder.header.status.membership"
          value={secondsLeft() > 0 ? describeTimeLeft(readText, secondsLeft()) : status()}
        />
        <StatusLine name="builder.header.status.limit" value={`${placedCount()}/${limit()}`} />
      </div>
    </>
  );
};
