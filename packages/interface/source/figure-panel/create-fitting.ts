import type { SavedFigure } from '@volt/world';
import { type Accessor, createMemo, createSignal } from 'solid-js';
import type { FigureControls } from '../figure-controls.ts';
import { followSource } from '../follow-source.ts';
import { type ChosenFigure, readChosenFigure } from './chosen-figure.ts';
import { changeWorn, type Fitting, sendFigure } from './fitting.ts';
import type { Tailor } from './tailor.ts';

export const createFitting = ({ player, commands }: FigureControls, tailor: Accessor<Tailor>) => {
  const wornFigure = followSource(player, ({ details }) => details?.figure ?? '');
  const wornGender = followSource(player, ({ details }) => details?.gender ?? '');
  const worn = createMemo(() => readChosenFigure({ figure: wornFigure(), gender: wornGender() }));
  const [fitting, setFitting] = createSignal<Fitting>((previous) => {
    if (!previous) return { worn: worn(), chosen: worn(), unansweredFigures: [] };
    return previous.worn === worn() ? previous : changeWorn(previous, worn(), tailor());
  });
  return {
    worn,
    chosen: createMemo(() => fitting().chosen),
    choose: (chosen: ChosenFigure): void => {
      setFitting((current) => ({ ...current, chosen }));
    },
    wear: (figure: SavedFigure): void => {
      setFitting((current) => sendFigure(current, figure));
      commands.wear(figure);
    },
  };
};
