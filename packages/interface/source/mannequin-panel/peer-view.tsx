import type { Mannequin, Player } from '@volt/world';
import { createMemo, Loading, Show } from 'solid-js';
import type { ContentsControls } from '../contents-controls.ts';
import { followSource } from '../follow-source.ts';
import { isClubOutfit } from './club-outfit.ts';
import { ClubView, VisitView } from './mannequin-views.tsx';

interface PeerViewProps {
  readonly mannequin: Mannequin;
  readonly player: Player;
  readonly contents: Pick<ContentsControls, 'loadFigureRules' | 'openClub'>;
  readonly onWear: () => void;
  readonly onClose: () => void;
}

export const PeerView = (props: PeerViewProps) => {
  const wearerGender = followSource(props.player, ({ details }) => details?.gender.toUpperCase());
  const isClubMember = followSource(props.player, (player) => player.isClubMember);
  const figureRules = createMemo(() => (isClubMember() ? Promise.resolve('') : props.contents.loadFigureRules()));
  const canWear = () => props.mannequin.gender.toUpperCase() === wearerGender();
  const isClubLocked = () => !isClubMember() && isClubOutfit(figureRules(), props.mannequin.clothes);
  return (
    <Loading>
      <Show
        when={canWear() && isClubLocked()}
        fallback={
          <VisitView name={props.mannequin.name} canWear={canWear()} onWear={props.onWear} onClose={props.onClose} />
        }
      >
        <ClubView onJoinClub={props.contents.openClub} />
      </Show>
    </Loading>
  );
};
