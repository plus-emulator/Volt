import { GroupDeparture } from './group-departure.tsx';
import styles from './group-footer.module.css';
import type { GroupPanelProps } from './group-panel-props.ts';
import { MembershipLine } from './membership-line.tsx';

export const GroupFooter = (props: GroupPanelProps) => (
  <footer class={styles['footer']}>
    <GroupDeparture details={props.details} controls={props.controls} player={props.player}>
      {(depart) => <MembershipLine details={props.details} onDepart={depart} />}
    </GroupDeparture>
  </footer>
);
