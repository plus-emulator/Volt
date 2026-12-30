import { lazy } from 'solid-js';
import { CLUB_PAGE_LINK } from '../club-controls.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from './hotel-interface.tsx';

const GroupPanel = lazy(() => import('../group-panel/group-panel.tsx'), { export: 'GroupPanel' });
const ClubRequiredWindow = lazy(() => import('../group-panel/club-required-window.tsx'), {
  export: 'ClubRequiredWindow',
});
const FoundingPanel = lazy(() => import('../founding-panel/founding-panel.tsx'), { export: 'FoundingPanel' });

export const OpenGroups = (props: HotelControls) => {
  const details = followSource(props.groups.openGroup, (openGroup) => openGroup.details);
  const clubNeed = followSource(props.groups.openGroup, (openGroup) => openGroup.clubNeed);
  const foundingOptions = followSource(props.groups.groups, (groups) => groups.foundingOptions);
  const openProfile = (accountId: number): void => {
    props.groups.openGroup.close();
    props.profile.open(accountId);
  };
  return (
    <>
      <LoadedPanel when={details()}>
        {(shown) => (
          <GroupPanel
            details={shown()}
            controls={props.groups}
            player={props.player}
            friends={props.friends.friends}
            onEnterRoom={props.navigation.enterRoom}
            onOpenProfile={openProfile}
          />
        )}
      </LoadedPanel>
      <LoadedPanel when={foundingOptions()}>
        {(options) => (
          <FoundingPanel options={options()} controls={props.groups} player={props.player} purse={props.shop.purse} />
        )}
      </LoadedPanel>
      <LoadedPanel when={clubNeed()}>
        {(action) => (
          <ClubRequiredWindow
            action={action()}
            onJoinClub={() => props.shop.links.follow(`catalog/open/${CLUB_PAGE_LINK}`)}
            onClose={props.groups.openGroup.forgetClubNeed}
          />
        )}
      </LoadedPanel>
    </>
  );
};
