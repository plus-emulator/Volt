import { Match, Show, Switch } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { GroupPanelProps } from './group-panel-props.ts';
import styles from './group-panel.module.css';
import { RemovalQuestion } from './removal-question.tsx';

export const MembershipButtons = (props: GroupPanelProps) => {
  const ownId = followSource(props.player, ({ details }) => details?.id ?? 0);
  const removal = followSource(props.controls.openGroup, (openGroup) => openGroup.removal);
  const leaving = () => (removal()?.accountId === ownId() ? removal() : undefined);
  const isMember = () => !['none', 'requested'].includes(props.details.role);
  return (
    <Show
      when={leaving()}
      fallback={
        <div class={styles['buttons']}>
          <Switch>
            <Match when={isMember()}>
              <PushButton
                isPressed={props.details.isFavourite}
                onPress={() => props.controls.commands.changeFavourite(props.details.id, !props.details.isFavourite)}
              >
                Favourite
              </PushButton>
              <Show when={props.details.role !== 'owner'}>
                <PushButton onPress={() => props.controls.members.askRemoval(props.details.id, ownId())}>
                  Leave the group
                </PushButton>
              </Show>
            </Match>
            <Match when={props.details.role === 'none' && props.details.access !== 'closed'}>
              <PushButton onPress={() => props.controls.commands.join(props.details.id)}>
                {props.details.access === 'open' ? 'Join' : 'Ask to join'}
              </PushButton>
            </Match>
          </Switch>
        </div>
      }
    >
      {(asked) => (
        <RemovalQuestion
          question={`Leave ${props.details.name}?`}
          buttonTitle="Leave"
          removal={asked()}
          onCancel={props.controls.openGroup.forgetRemoval}
          onConfirm={() => props.controls.members.remove(props.details.id, ownId())}
        />
      )}
    </Show>
  );
};
