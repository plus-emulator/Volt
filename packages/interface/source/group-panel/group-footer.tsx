import { createSignal, Match, Switch } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { GroupDeletion } from './group-deletion.tsx';
import styles from './group-footer.module.css';
import type { GroupPanelProps } from './group-panel-props.ts';
import { MembershipLine } from './membership-line.tsx';
import { RemovalQuestion } from './removal-question.tsx';

export const GroupFooter = (props: GroupPanelProps) => {
  const { commands, members, openGroup } = props.controls;
  const [isDeleting, setIsDeleting] = createSignal(false);
  const ownId = followSource(props.player, ({ details }) => details?.id ?? 0);
  const removal = followSource(openGroup, (source) => source.removal);
  const leaving = () => (removal()?.accountId === ownId() ? removal() : undefined);
  return (
    <footer class={styles['footer']}>
      <Switch
        fallback={
          <MembershipLine
            details={props.details}
            onChangeFavourite={(isFavourite) => commands.changeFavourite(props.details.id, isFavourite)}
            onLeave={() => members.askRemoval(props.details.id, ownId())}
            onDelete={() => setIsDeleting(true)}
          />
        }
      >
        <Match when={isDeleting()}>
          <GroupDeletion
            groupName={props.details.name}
            onCancel={() => setIsDeleting(false)}
            onDelete={() => commands.delete(props.details.id)}
          />
        </Match>
        <Match when={leaving()}>
          {(asked) => (
            <RemovalQuestion
              question={`Are you sure you want to leave ${props.details.name}?`}
              buttonTitle="Leave Group"
              removal={asked()}
              onCancel={openGroup.forgetRemoval}
              onConfirm={() => members.remove(props.details.id, ownId())}
            />
          )}
        </Match>
      </Switch>
    </footer>
  );
};
