import { lazy, Show } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from './hotel-interface.tsx';

const GroupPanel = lazy(() => import('../group-panel/group-panel.tsx'), { export: 'GroupPanel' });
const FoundingPanel = lazy(() => import('../founding-panel/founding-panel.tsx'), { export: 'FoundingPanel' });

export const OpenGroups = (props: HotelControls) => {
  const details = followSource(props.groups.openGroup, (openGroup) => openGroup.details);
  const foundingOptions = followSource(props.groups.groups, (groups) => groups.foundingOptions);
  const openProfile = (accountId: number): void => {
    props.groups.openGroup.close();
    props.profile.open(accountId);
  };
  return (
    <>
      <LoadedPanel>
        <Show when={details()}>
          {(shown) => (
            <GroupPanel
              details={shown()}
              controls={props.groups}
              player={props.player}
              friends={props.friends.friends}
              loadPortrait={props.view.loadPortrait}
              onEnterRoom={props.navigation.enterRoom}
              onOpenProfile={openProfile}
            />
          )}
        </Show>
      </LoadedPanel>
      <LoadedPanel>
        <Show when={foundingOptions()}>
          {(options) => (
            <FoundingPanel options={options()} controls={props.groups} player={props.player} purse={props.shop.purse} />
          )}
        </Show>
      </LoadedPanel>
    </>
  );
};
