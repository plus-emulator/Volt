import { BLUE_TEAM } from '@volt/world';

const BLUE_UNIFORM = 'ch-20000-1';
const RED_UNIFORM = 'ch-20001-1';
const REPLACED_GARMENT = /^c[hc]-/;

export const dressForTeam = (figure: string, team: number): string =>
  [
    ...figure.split('.').filter((garment) => !REPLACED_GARMENT.test(garment)),
    team === BLUE_TEAM ? BLUE_UNIFORM : RED_UNIFORM,
  ].join('.');
