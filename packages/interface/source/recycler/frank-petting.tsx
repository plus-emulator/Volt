import { createSignal, For } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './frank-petting.module.css';

interface Feeling {
  readonly id: number;
  readonly artName: string;
  readonly shift: number;
  readonly seconds: number;
}

const ART_NAMES = ['recycler-blush', 'recycler-heart'];
const RISE_IN_PIXELS = 260;

const createFeeling = (id: number): Feeling => ({
  id,
  artName: ART_NAMES[Math.floor(Math.random() * ART_NAMES.length)] ?? 'recycler-heart',
  shift: Math.floor(Math.random() * 70),
  seconds: RISE_IN_PIXELS / (30 + Math.random() * 80),
});

export const FrankPetting = (props: { readonly title: string }) => {
  const [feelings, setFeelings] = createSignal<readonly Feeling[]>([]);
  let petCount = 0;
  const pet = (): void => {
    petCount += 1;
    setFeelings([...feelings(), createFeeling(petCount)]);
  };
  const forget = (gone: Feeling): void => {
    setFeelings((shown) => shown.filter((feeling) => feeling !== gone));
  };
  return (
    <>
      <span class={styles['pet']}>
        <PushButton onPress={pet}>{props.title}</PushButton>
      </span>
      <For each={feelings()}>
        {(feeling) => (
          <span
            class={styles['feeling']}
            style={{ '--shift': `${feeling.shift}px`, '--rise-time': `${feeling.seconds}s` }}
            onAnimationEnd={({ currentTarget, target }) => {
              if (target === currentTarget) forget(feeling);
            }}
          >
            <span>
              <ArtIcon name={feeling.artName} title="" />
            </span>
          </span>
        )}
      </For>
    </>
  );
};
