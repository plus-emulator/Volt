import { Show } from 'solid-js';
import { ArtButton } from '../art-button/art-button.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { GroupHeader } from './group-header.tsx';
import { GroupOverview } from './group-overview.tsx';
import type { GroupPanelPage } from './group-panel-page.ts';
import type { GroupPanelProps } from './group-panel-props.ts';
import styles from './group-summary.module.css';
import { followGroupWords } from '../group-words/group-words.ts';
import { JoinButton } from './join-button.tsx';

interface GroupSummaryProps extends GroupPanelProps {
  readonly onOpenPage: (page: GroupPanelPage) => void;
  readonly onOpenMembers: () => void;
  readonly onOpenInvitation: () => void;
}

export const GroupSummary = (props: GroupSummaryProps) => {
  const word = followGroupWords(props.controls);
  return (
    <div class={styles['summary']}>
      <GroupHeader details={props.details} word={word} locateImage={props.controls.locateImage}>
        <Show when={props.details.role === 'owner'}>
          <ArtButton
            icon="group-settings"
            title="Manage"
            label="Manage this group"
            onPress={() => props.onOpenPage('settings')}
          />
        </Show>
      </GroupHeader>
      <div class={styles['body']}>
        <Show when={props.details.description}>
          {(description) => <p class={styles['description']}>{description()}</p>}
        </Show>
        <div class={styles['buttons']}>
          <Show when={props.details.roomId > 0}>
            <PushButton isMainAction onPress={() => props.onEnterRoom(props.details.roomId)}>
              Go to homeroom
            </PushButton>
          </Show>
          <Show when={props.details.canInvite}>
            <PushButton onPress={() => props.onOpenInvitation()}>Invite friends</PushButton>
          </Show>
          <JoinButton
            details={props.details}
            onJoin={props.controls.commands.join}
            locateImage={props.controls.locateImage}
          />
        </div>
        <GroupOverview {...props} word={word} />
      </div>
    </div>
  );
};
