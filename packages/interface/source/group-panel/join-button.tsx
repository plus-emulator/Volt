import type { GroupDetails } from '@volt/world';
import { Show } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { ACCESS_PICTURES } from '../group-membership/access-pictures.ts';
import { createJoining } from '../group-membership/create-joining.ts';
import { findMembershipStep, type MembershipStep } from '../group-membership/membership-step.ts';

interface JoinButtonProps {
  readonly details: GroupDetails;
  readonly controls: Pick<HotelControls, 'groups' | 'locateImage'>;
}

const TITLE_KEYS: Readonly<Partial<Record<MembershipStep, WindowTextKey>>> = {
  join: 'group.join',
  request: 'groups.detail.request',
  closed: 'groups.detail.closed',
};

export const JoinButton = (props: JoinButtonProps) => {
  const readText = useWindowTexts();
  const { isAsked, join } = createJoining(props);
  const step = () => findMembershipStep(props.details);
  const titleKey = () => {
    const reached = step();
    return reached && TITLE_KEYS[reached];
  };
  return (
    <Show when={titleKey()}>
      {(key) => (
        <PushButton isDisabled={step() === 'closed' || isAsked()} onPress={join}>
          <img src={props.controls.locateImage(ACCESS_PICTURES[props.details.access])} alt="" data-group-access />
          {readText(key())}
        </PushButton>
      )}
    </Show>
  );
};
