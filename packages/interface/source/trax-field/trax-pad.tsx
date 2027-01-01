import { createEffect, createMemo, For, onCleanup } from 'solid-js';
import { useWiredTexts } from '../wired-texts.tsx';
import styles from './trax-field.module.css';
import { findPackColor, findSampleId, SAMPLES_PER_PACK, TRAX_PACKS } from './trax-packs.ts';

interface TraxPadProps {
  readonly pack: number;
  readonly chosen: number;
  readonly playSample: (sampleId: number) => () => void;
  readonly onChoose: (sample: number) => void;
}

const SAMPLES = Array.from({ length: SAMPLES_PER_PACK }, (_unused, position) => position + 1);

export const TraxPad = (props: TraxPadProps) => {
  const text = useWiredTexts();
  let stopSample: (() => void) | undefined;
  const stop = (): void => stopSample?.();
  const pack = createMemo(() => props.pack);
  createEffect(pack, stop, { defer: true });
  onCleanup(stop);
  return (
    <div class={styles['pad']} style={{ '--color': findPackColor(props.pack) }}>
      <For each={SAMPLES}>
        {(sample) => (
          <button
            class={styles['sample']}
            type="button"
            title={text('wiredfurni.params.trax_sound.preview', { index: sample })}
            aria-label={text('wiredfurni.params.trax_sound.preview', { index: sample })}
            aria-pressed={props.chosen === sample ? 'true' : 'false'}
            data-is-black={findPackColor(props.pack) === '#000000' ? '' : undefined}
            style={{ '--symbol': sample - 1 }}
            onClick={() => {
              stop();
              props.onChoose(sample);
              if (TRAX_PACKS.includes(props.pack)) stopSample = props.playSample(findSampleId(props.pack, sample));
            }}
          />
        )}
      </For>
    </div>
  );
};
