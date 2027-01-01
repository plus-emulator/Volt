import type { MemberFilter } from '@volt/world';
import { Show } from 'solid-js';
import { ArtButton } from '../art-button/art-button.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { GroupHeader } from './group-header.tsx';
import { GroupOverview } from './group-overview.tsx';
import type { GroupPanelProps } from './group-panel-props.ts';
import styles from './group-summary.module.css';
import { useWindowTexts } from '../window-texts.tsx';
import { JoinButton } from './join-button.tsx';

interface GroupSummaryProps extends GroupPanelProps {
  readonly onOpenManagement: () => void;
  readonly onOpenMembers: (filter: MemberFilter) => void;
  readonly onOpenInvitation: () => void;
}

export const GroupSummary = (props: GroupSummaryProps) => {
  const readText = useWindowTexts();
  return (
    <div class={styles['summary']}>
      <GroupHeader details={props.details} locateImage={props.controls.locateImage}>
        <Show when={props.details.role === 'owner'}>
          <ArtButton
            icon="group-settings"
            title={readText('group.manage')}
            label={readText('group.manage')}
            onPress={() => props.onOpenManagement()}
          />
        </Show>
      </GroupHeader>
      <div class={styles['body']}>
        <Show when={props.details.description}>
          {(description) => <p class={styles['description']}>{description()}</p>}
        </Show>
        <div class={styles['buttons']}>
          <Show when={props.details.roomId > 0}>
            <span class={styles['visit']}>
              <PushButton onPress={() => props.onEnterRoom(props.details.roomId)}>
                {readText('groups.detail.homeroom')}
              </PushButton>
            </span>
          </Show>
          <span class={styles['second']}>
            <Show when={props.details.canInvite}>
              <PushButton onPress={() => props.onOpenInvitation()}>
                {readText('groups.invite_friends.title')}
              </PushButton>
            </Show>
            <JoinButton
              details={props.details}
              onJoin={props.controls.commands.join}
              locateImage={props.controls.locateImage}
            />
          </span>
        </div>
        <GroupOverview {...props} />
      </div>
    </div>
  );
};
