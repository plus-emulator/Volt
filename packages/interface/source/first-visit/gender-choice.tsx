import { For } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import type { PlayerStyle } from './create-style.ts';
import styles from './gender-choice.module.css';

const GENDERS = [
  { gender: 'M', title: 'register.gender.male' },
  { gender: 'F', title: 'register.gender.female' },
] as const;

export const GenderChoice = (props: { readonly style: PlayerStyle }) => {
  const readText = useWindowTexts();
  return (
    <div class={styles['genders']}>
      <For each={GENDERS}>
        {({ gender, title }) => (
          <button
            class={styles['gender']}
            type="button"
            aria-pressed={props.style.gender() === gender ? 'true' : 'false'}
            onClick={() => {
              if (props.style.gender() !== gender) props.style.draw(gender);
            }}
          >
            <ArtIcon name={`first-visit-gender-${gender}${props.style.gender() === gender ? '' : '-off'}`} title="" />
            {readText(title)}
          </button>
        )}
      </For>
      <button
        class={styles['dice']}
        type="button"
        aria-label="Random style"
        onClick={() => props.style.draw(props.style.gender())}
      >
        <ArtIcon name="style-dice" title="?" />
      </button>
    </div>
  );
};
