import { Loading } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import { type GroupPanelPage, PAGE_TITLES } from './group-panel-page.ts';
import type { GroupPanelProps } from './group-panel-props.ts';
import styles from './group-panel.module.css';
import { ManagePage } from './manage-page.tsx';

interface OpenedGroupPageProps extends GroupPanelProps {
  readonly page: GroupPanelPage;
  readonly onLeave: () => void;
}

export const OpenedGroupPage = (props: OpenedGroupPageProps) => (
  <div class={styles['page']}>
    <div class={styles['heading']}>
      <PushButton onPress={() => props.onLeave()}>‹ {props.details.name}</PushButton>
      <strong>{PAGE_TITLES[props.page]}</strong>
    </div>
    <Loading>
      <ManagePage {...props} />
    </Loading>
  </div>
);
