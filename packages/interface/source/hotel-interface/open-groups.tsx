import { lazy } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { LoadedPanel } from '../loaded-panel/loaded-panel.tsx';
import { followSource } from '../follow-source.ts';

const GroupWindows = lazy(() => import('../group-panel/group-windows.tsx'), { export: 'GroupWindows' });
const FoundingPanel = lazy(() => import('../founding-panel/founding-panel.tsx'), { export: 'FoundingPanel' });

const InvitationWindow = lazy(() => import('../group-invitation/invitation-window.tsx'), {
  export: 'InvitationWindow',
});

export const OpenGroups = (props: { readonly controls: HotelControls }) => {
  const { clubNeed, founding, wanted } = props.controls.groups.windows;
  const isOpen = () => wanted() !== undefined || clubNeed() !== undefined;
  const invitation = followSource(props.controls.groups.invitations, (invitations) => invitations.asking);
  return (
    <>
      <LoadedPanel when={invitation()} isKeyed>
        {(asked) => <InvitationWindow invitation={asked()} controls={props.controls.groups} />}
      </LoadedPanel>
      <LoadedPanel when={isOpen()}>
        <GroupWindows controls={props.controls} />
      </LoadedPanel>
      <LoadedPanel when={founding()}>
        {(options) => (
          <FoundingPanel
            options={options()}
            controls={props.controls.groups}
            player={props.controls.player}
            purse={props.controls.catalogue.purse}
            links={props.controls.catalogue.links}
          />
        )}
      </LoadedPanel>
    </>
  );
};
