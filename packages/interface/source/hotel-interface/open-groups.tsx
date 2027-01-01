import { lazy } from 'solid-js';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from './hotel-interface.tsx';

const GroupWindows = lazy(() => import('../group-panel/group-windows.tsx'), { export: 'GroupWindows' });
const FoundingPanel = lazy(() => import('../founding-panel/founding-panel.tsx'), { export: 'FoundingPanel' });

const InvitationWindow = lazy(() => import('../group-invitation/invitation-window.tsx'), {
  export: 'InvitationWindow',
});

export const OpenGroups = (props: HotelControls) => {
  const { clubNeed, founding, wanted } = props.groups.windows;
  const isOpen = () => wanted() !== undefined || clubNeed() !== undefined;
  const invitation = followSource(props.groups.invitations, (invitations) => invitations.asking);
  return (
    <>
      <LoadedPanel when={invitation()} isKeyed>
        {(asked) => <InvitationWindow invitation={asked()} controls={props.groups} />}
      </LoadedPanel>
      <LoadedPanel when={isOpen()}>
        <GroupWindows {...props} />
      </LoadedPanel>
      <LoadedPanel when={founding()}>
        {(options) => (
          <FoundingPanel
            options={options()}
            controls={props.groups}
            player={props.player}
            purse={props.shop.purse}
            links={props.shop.links}
          />
        )}
      </LoadedPanel>
    </>
  );
};
