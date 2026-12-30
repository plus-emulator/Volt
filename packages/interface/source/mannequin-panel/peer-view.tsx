import { Loading, Show } from 'solid-js';
import { ClubView, VisitView } from './mannequin-views.tsx';
import type { WearChecks } from './wearing.ts';

interface PeerViewProps {
  readonly name: string;
  readonly checks: WearChecks;
  readonly onJoinClub: () => void;
  readonly onWear: () => void;
  readonly onClose: () => void;
}

export const PeerView = (props: PeerViewProps) => (
  <Loading>
    <Show
      when={props.checks.canWear() && props.checks.isClubLocked()}
      fallback={
        <VisitView name={props.name} canWear={props.checks.canWear()} onWear={props.onWear} onClose={props.onClose} />
      }
    >
      <ClubView onJoinClub={props.onJoinClub} />
    </Show>
  </Loading>
);

export const WearRefusal = (props: PeerViewProps) => (
  <Loading>
    <Show
      when={props.checks.isClubLocked()}
      fallback={<VisitView name={props.name} canWear={false} onWear={props.onWear} onClose={props.onClose} />}
    >
      <ClubView onJoinClub={props.onJoinClub} />
    </Show>
  </Loading>
);
