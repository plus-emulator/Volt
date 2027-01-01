import { createSignal, onSettled } from 'solid-js';
import { IS_TOUCH } from '../is-phone.ts';
import type { LinkControls } from '../link-controls.ts';
import { LongTextField } from '../text-field/long-text-field.tsx';
import { PageText } from './page-text.tsx';
import styles from './request-field.module.css';

interface TrophyInscriptionProps {
  readonly label: string | undefined;
  readonly links: LinkControls;
  readonly onChange: (inscription: string) => void;
}

const LONGEST_INSCRIPTION = 300;

export const TrophyInscription = (props: TrophyInscriptionProps) => {
  const [text, setText] = createSignal('');
  const [box, setBox] = createSignal<HTMLElement | undefined>(undefined, { ownedWrite: true });
  onSettled(() => {
    if (!IS_TOUCH) box()?.querySelector('textarea')?.focus({ preventScroll: true });
  });
  return (
    <div ref={setBox} class={styles['inscription']}>
      <span>
        <PageText markup={props.label} links={props.links} />
      </span>
      <LongTextField
        label={props.label ?? ''}
        text={text()}
        longestText={LONGEST_INSCRIPTION}
        onInput={(typed) => {
          setText(typed);
          props.onChange(typed.trim());
        }}
      />
    </div>
  );
};
