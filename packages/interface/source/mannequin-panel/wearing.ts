import type { Mannequin, Player } from '@volt/world';
import { createEffect, createMemo, createSignal } from 'solid-js';
import { CLUB_CENTER_LINK } from '../club-controls.ts';
import type { FigureControls } from '../figure-controls.ts';
import { readFigureRules } from '../figure-panel/figure-rules.ts';
import { followSource } from '../follow-source.ts';
import type { FurniturePanelProps } from '../furniture-panel-props.ts';
import { isClubOutfit } from './club-outfit.ts';

export interface WearChecks {
  readonly isClubWear: (clothes: string) => boolean;
  readonly canWear: () => boolean;
  readonly isClubLocked: () => boolean;
}

const followWearChecks = (
  player: Player,
  loadFigureRules: FigureControls['loadFigureRules'],
  mannequin: () => Mannequin,
): WearChecks => {
  const wearerGender = followSource(player, ({ details }) => details?.gender.toUpperCase());
  const isClubMember = followSource(player, (source) => source.isClubMember);
  const figureRules = createMemo(async () => readFigureRules(await loadFigureRules()));
  const isClubWear = (clothes: string): boolean => isClubOutfit(figureRules(), clothes);
  return {
    isClubWear,
    canWear: () => mannequin().gender.toUpperCase() === wearerGender(),
    isClubLocked: () => !isClubMember() && isClubWear(mannequin().clothes),
  };
};

export const createWearing = (
  props: FurniturePanelProps<'contents' | 'figure' | 'links' | 'player'>,
  mannequin: () => Mannequin,
) => {
  const { contents, figure, player } = props.controls;
  const checks = followWearChecks(player, figure.loadFigureRules, mannequin);
  const [askedId, setAskedId] = createSignal<number>();
  const isAsked = () => askedId() === props.furnitureId;
  const isAllowed = () => checks.canWear() && !checks.isClubLocked();
  const wear = (): void => {
    contents.switchFurniture(props.furnitureId);
    props.onClose();
  };
  createEffect(
    () => isAsked() && isAllowed(),
    (isWearing) => {
      if (isWearing) wear();
    },
  );
  return {
    ask: () => setAskedId(props.furnitureId),
    isRefused: () => isAsked() && !isAllowed(),
    choice: {
      get name() {
        return mannequin().name;
      },
      checks,
      onJoinClub: () => props.controls.links.follow(CLUB_CENTER_LINK),
      onWear: wear,
      onClose: props.onClose,
    },
  };
};
