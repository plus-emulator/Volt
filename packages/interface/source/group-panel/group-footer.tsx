import { GroupDeparture } from './group-departure.tsx';
import styles from './group-footer.module.css';
import type { GroupPanelProps } from './group-panel-props.ts';
import { MembershipLine } from './membership-line.tsx';
import type { TextReader } from '../window-texts.tsx';

interface GroupFooterProps extends GroupPanelProps {
  readonly word: TextReader;
}

export const GroupFooter = (props: GroupFooterProps) => (
  <footer class={styles['footer']}>
    <GroupDeparture details={props.details} controls={props.controls} player={props.player}>
      {(depart) => <MembershipLine details={props.details} word={props.word} onDepart={depart} />}
    </GroupDeparture>
  </footer>
);
