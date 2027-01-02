import { createSignal } from 'solid-js';
import { IS_TOUCH } from '../is-phone.ts';
import type { LinkControls } from '../link-controls.ts';
import { LongTextField } from '../text-field/long-text-field.tsx';
import { PageText } from '../page-text/page-text.tsx';
import { useReplacedText } from '../text-replacing.ts';
import styles from './request-field.module.css';

interface TrophyInscriptionProps {
  readonly label: string | undefined;
  readonly links: LinkControls;
  readonly onChange: (inscription: string) => void;
}

const LONGEST_INSCRIPTION = 300;

export const TrophyInscription = (props: TrophyInscriptionProps) => {
  const showText = useReplacedText();
  const [text, setText] = createSignal('');
  return (
    <div class={styles['inscription']}>
      <span>
        <PageText markup={props.label} links={props.links} />
      </span>
      <LongTextField
        label={showText(props.label ?? '')}
        text={text()}
        longestText={LONGEST_INSCRIPTION}
        isFocusedAtOpen={!IS_TOUCH}
        onInput={(typed) => {
          setText(typed);
          props.onChange(typed.trim());
        }}
      />
    </div>
  );
};
