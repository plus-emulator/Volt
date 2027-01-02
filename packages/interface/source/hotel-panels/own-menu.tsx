import { OWN_ROOMS } from '@volt/world';
import { type Element as SolidElement, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { CountBadge } from '../count-badge/count-badge.tsx';
import { useFirstRoomTexts } from '../first-room-texts.ts';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { IconChoice } from '../icon-choice/icon-choice.tsx';
import { IS_TOUCH } from '../is-phone.ts';
import { MeMenu } from '../me-menu/me-menu.tsx';
import { ContributedButtons } from './contributed-buttons.tsx';
import { MenuEntry } from './menu-entry.tsx';
import type { PanelToggles } from '../panel-names.ts';

interface OwnMenuProps extends PanelToggles {
  readonly controls: Pick<
    HotelControls,
    'contributions' | 'groups' | 'loadPanelCommands' | 'navigator' | 'player' | 'profile' | 'selection'
  >;
  readonly isInRoom: boolean;
  readonly movedCount?: number;
  readonly children?: SolidElement;
}

const GuideEntry = (props: Pick<HotelControls, 'player'> & { readonly onPress: () => void }) => {
  const readText = useFirstRoomTexts();
  const canBeGuide = followSource(props.player, (player) => player.canBeGuide);
  return (
    <Show when={canBeGuide()}>
      <IconChoice
        icon={<ArtIcon name="staff" title="" />}
        landmark="guide-tool"
        title={readText('widget.memenu.guide')}
        onPress={() => props.onPress()}
      />
    </Show>
  );
};

export const OwnMenu = (props: OwnMenuProps) => {
  const ownId = () => props.controls.player.details?.id ?? 0;
  const invitationCount = followSource(props.controls.groups.groups, (groups) => groups.invitationCount);
  const unreadForumCount = followSource(props.controls.groups.forums.forums, (forums) => forums.unreadCount);
  const countLabel = () => (props.movedCount === undefined ? 'group invitations and unread forums' : 'new things');
  const selectSelf = (): void => props.controls.selection.selectPlayer(ownId());
  return (
    <MeMenu
      player={props.controls.player}
      count={
        <CountBadge count={invitationCount() + unreadForumCount() + (props.movedCount ?? 0)} label={countLabel()} />
      }
      onOpen={() => {
        props.controls.loadPanelCommands();
        if (props.isInRoom && !IS_TOUCH) selectSelf();
      }}
    >
      <MenuEntry icon="talents" titleKey="widget.memenu.talents" onPress={() => props.onToggle('talents')} />
      <MenuEntry
        icon="profile"
        titleKey="widget.memenu.profile"
        onPress={() => props.controls.profile.commands.open(ownId())}
      />
      <MenuEntry icon="groups" titleKey="widget.memenu.groups" onPress={() => props.onToggle('groups')}>
        <CountBadge count={invitationCount()} label="group invitations" />
      </MenuEntry>
      <MenuEntry
        icon="own-rooms"
        titleKey="widget.memenu.myrooms"
        onPress={() => props.controls.navigator.browsing.browse('', OWN_ROOMS)}
      />
      <MenuEntry icon="figure" titleKey="widget.memenu.editavatar" onPress={() => props.onToggle('figure')} />
      <MenuEntry
        icon="forums"
        titleKey="widget.memenu.forums"
        onPress={props.controls.groups.forums.forumWindow.browse}
      >
        <CountBadge count={unreadForumCount()} label="unread forums" />
      </MenuEntry>
      <GuideEntry player={props.controls.player} onPress={() => props.onToggle('guide-tool')} />
      <Show when={props.isInRoom && IS_TOUCH}>
        <IconChoice icon={<ArtIcon name="actions" title="" />} title="Actions" onPress={selectSelf} />
      </Show>
      <ContributedButtons button={IconChoice} buttons={props.controls.contributions.meMenuButtons} />
      {props.children}
    </MeMenu>
  );
};
