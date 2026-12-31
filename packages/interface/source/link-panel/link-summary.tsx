import type { LinkNetwork } from '@volt/world';
import { LinkButton } from '../link-button/link-button.tsx';
import { useWiredTexts } from '../wired-texts.tsx';
import styles from './link-panel.module.css';

interface LinkSummaryProps {
  readonly chosen: LinkNetwork | undefined;
  readonly onClear: () => void;
}

export const LinkSummary = (props: LinkSummaryProps) => {
  const text = useWiredTexts();
  return (
    <div class={styles['summary']}>
      <strong>
        {props.chosen ? text('wiredlink.selected', { name: props.chosen.name }) : text('wiredlink.selected.none')}
      </strong>
      <LinkButton onPress={props.onClear}>{text('wiredlink.clear')}</LinkButton>
    </div>
  );
};
