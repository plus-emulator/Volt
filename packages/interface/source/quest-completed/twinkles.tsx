import { Repeat } from 'solid-js';
import styles from './twinkles.module.css';

const TWINKLES = 15;
const FIRST_MILLISECONDS = 800;
const MILLISECONDS_BETWEEN = 300;
const SPREAD = 44;

const choosePlace = (): string => `${Math.round(Math.random() * SPREAD)}px`;

export const Twinkles = (props: { readonly locateImage: (path: string) => string }) => {
  const picture = (number: number): string => `url("${props.locateImage(`Quests/ach_twinkle${number}.png`)}")`;
  return (
    <span
      class={styles['twinkles']}
      style={{
        '--twinkle-1': picture(1),
        '--twinkle-2': picture(2),
        '--twinkle-3': picture(3),
        '--twinkle-4': picture(4),
        '--twinkle-5': picture(5),
        '--twinkle-6': picture(6),
      }}
    >
      <Repeat count={TWINKLES}>
        {(index) => (
          <i
            style={{
              'animation-delay': `${FIRST_MILLISECONDS + index * MILLISECONDS_BETWEEN}ms`,
              translate: `${choosePlace()} ${choosePlace()}`,
            }}
          />
        )}
      </Repeat>
    </span>
  );
};
