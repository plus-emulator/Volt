import type { ForumMessage, ReportSubject } from '@volt/world';
import { Show } from 'solid-js';
import { canChangeVisibility } from './describe-moderation.ts';
import type { OpenForumProps } from './forums-panel-props.ts';
import { IconCommand } from './icon-command.tsx';

interface ModerationCommandsProps extends Pick<OpenForumProps, 'forum'> {
  readonly onReport: (subject: ReportSubject) => void;
  readonly post: Pick<ForumMessage, 'authorId' | 'authorName' | 'moderatorName' | 'visibility'>;
  readonly threadId: number;
  readonly messageId: number | undefined;
  readonly onModerate: () => void;
}

export const ModerationCommands = (props: ModerationCommandsProps) => {
  const isVisible = () => props.post.visibility === 'visible';
  const report = (): void => {
    props.onReport({
      kind: 'forum',
      accountId: props.post.authorId,
      name: props.post.authorName,
      groupId: props.forum.groupId,
      threadId: props.threadId,
      messageId: props.messageId,
    });
  };
  return (
    <>
      <Show when={canChangeVisibility(props.forum, props.post)}>
        <IconCommand
          look={isVisible() ? 'hide' : 'restore'}
          icon={isVisible() ? 'message-hide' : 'message-restore'}
          title={isVisible() ? 'Hide' : 'Restore'}
          onPress={props.onModerate}
        />
      </Show>
      <Show when={!props.forum.refusals.report}>
        <IconCommand look="report" icon="message-report" title="Report" onPress={report} />
      </Show>
    </>
  );
};
