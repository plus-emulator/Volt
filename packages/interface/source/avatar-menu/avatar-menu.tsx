import type { Avatar } from '@volt/world';
import { type Element as SolidElement } from 'solid-js';
import { AvatarName } from '../avatar-name/avatar-name.tsx';
import { describeAvatarName } from '../avatar-name/describe-avatar-name.ts';
import { isPhone } from '../is-phone.ts';
import type { RoomView } from '../room-view.ts';
import { MenuFrame } from './menu-frame.tsx';

interface AvatarMenuProps {
  readonly avatar: Avatar;
  readonly followAvatar: RoomView['followAvatar'];
  readonly children: SolidElement;
  readonly isOwn?: boolean;
  readonly isPet?: boolean;
  readonly mark?: SolidElement;
  readonly onOpenProfile?: () => void;
}

const findLook = ({ isOwn, isPet }: AvatarMenuProps): 'other' | 'own' | 'pet' => {
  if (isPet) return 'pet';
  return isOwn ? 'own' : 'other';
};

export const AvatarMenu = (props: AvatarMenuProps) => (
  <MenuFrame
    label={`Commands for ${describeAvatarName(props.avatar)}`}
    name={<AvatarName avatar={props.avatar} />}
    follow={(onMove) => props.followAvatar(props.avatar, onMove)}
    look={findLook(props)}
    mark={props.mark}
    onOpenName={props.avatar.isBlocked || isPhone() ? undefined : props.onOpenProfile}
  >
    {props.children}
  </MenuFrame>
);
