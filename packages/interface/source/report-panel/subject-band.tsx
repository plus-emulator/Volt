import type { ReportSubject } from '@volt/world';
import { Show } from 'solid-js';
import { LinkButton } from '../link-button/link-button.tsx';
import { PlayerFace } from '../player-face/player-face.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './subject-band.module.css';

interface SubjectBandProps {
  readonly subject: ReportSubject;
  readonly figure: string | undefined;
  readonly onChange: (() => void) | undefined;
}

const PERSON_KINDS: ReadonlySet<ReportSubject['kind']> = new Set(['friend', 'photo', 'player']);

export const SubjectBand = (props: SubjectBandProps) => {
  const readText = useWindowTexts();
  const isPerson = () => PERSON_KINDS.has(props.subject.kind);
  return (
    <header class={styles['band']}>
      <span class={styles['face']}>
        <Show when={props.figure}>{(figure) => <PlayerFace figure={figure()} />}</Show>
      </span>
      <b class={styles['title']}>{isPerson() ? readText('help.cfh.selected_user.title') : ''}</b>
      <strong class={styles['name']}>{props.subject.kind === 'forum' ? '' : props.subject.name}</strong>
      <Show when={props.onChange}>
        {(change) => (
          <span class={styles['change']}>
            <LinkButton onPress={() => change()()}>{readText('help.cfh.selected_user.change')}</LinkButton>
          </span>
        )}
      </Show>
    </header>
  );
};
