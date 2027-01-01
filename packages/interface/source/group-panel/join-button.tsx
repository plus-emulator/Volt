import type { GroupAccess, GroupDetails } from '@volt/world';
import { Show } from 'solid-js';
import type { GroupControls } from '../group-controls.ts';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { createJoining } from './create-joining.ts';
import { findMembershipOffer, type MembershipOffer } from './membership-offer.ts';

interface JoinButtonProps {
  readonly details: GroupDetails;
  readonly onJoin: GroupControls['commands']['join'];
  readonly locateImage: GroupControls['locateImage'];
}

export const TYPE_ICONS: Readonly<Record<GroupAccess, string>> = {
  open: 'guilds/grouptype_icon_5.png',
  request: 'guilds/grouptype_icon_1.png',
  closed: 'guilds/grouptype_icon_2.png',
};

const TITLE_KEYS: Readonly<Partial<Record<MembershipOffer, WindowTextKey>>> = {
  join: 'group.join',
  request: 'groups.detail.request',
  closed: 'groups.detail.closed',
};

export const JoinButton = (props: JoinButtonProps) => {
  const readText = useWindowTexts();
  const { isAsked, join } = createJoining(props, (groupId) => props.onJoin(groupId));
  const offer = () => findMembershipOffer(props.details);
  const titleKey = () => {
    const offered = offer();
    return offered && TITLE_KEYS[offered];
  };
  return (
    <Show when={titleKey()}>
      {(key) => (
        <PushButton isDisabled={offer() === 'closed' || isAsked()} onPress={join}>
          <img src={props.locateImage(TYPE_ICONS[props.details.access])} alt="" data-group-type />
          {readText(key())}
        </PushButton>
      )}
    </Show>
  );
};
