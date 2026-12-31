import type { GroupAccess, GroupDetails } from '@volt/world';
import { createSignal, Match, Switch } from 'solid-js';
import type { GroupControls } from '../group-controls.ts';
import type { TextReader } from '../window-texts.tsx';
import { PushButton } from '../push-button/push-button.tsx';

interface JoinButtonProps {
  readonly details: GroupDetails;
  readonly word: TextReader;
  readonly onJoin: GroupControls['commands']['join'];
  readonly locateImage: GroupControls['locateImage'];
}

export const TYPE_ICONS: Readonly<Record<GroupAccess, string>> = {
  open: 'guilds/grouptype_icon_5.png',
  request: 'guilds/grouptype_icon_1.png',
  closed: 'guilds/grouptype_icon_2.png',
};

const TypeIcon = (props: Pick<JoinButtonProps, 'details' | 'locateImage'>) => (
  <img src={props.locateImage(TYPE_ICONS[props.details.access])} alt="" data-group-type />
);

export const JoinButton = (props: JoinButtonProps) => {
  const [askedDetails, setAskedDetails] = createSignal<GroupDetails>();
  const isAsked = () => askedDetails() === props.details;
  const join = (): void => {
    setAskedDetails(props.details);
    props.onJoin(props.details.id);
  };
  return (
    <Switch>
      <Match when={props.details.role !== 'none'}>{undefined}</Match>
      <Match when={props.details.access === 'open'}>
        <PushButton isDisabled={isAsked()} onPress={join}>
          <TypeIcon {...props} />
          {props.word('group.join')}
        </PushButton>
      </Match>
      <Match when={props.details.access === 'request'}>
        <PushButton isDisabled={isAsked()} onPress={join}>
          <TypeIcon {...props} />
          {props.word('groups.detail.request')}
        </PushButton>
      </Match>
      <Match when={props.details.access === 'closed'}>
        <PushButton isDisabled onPress={join}>
          <TypeIcon {...props} />
          {props.word('groups.detail.closed')}
        </PushButton>
      </Match>
    </Switch>
  );
};
