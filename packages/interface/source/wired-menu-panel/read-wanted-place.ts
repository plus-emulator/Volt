import { FURNITURE_HOLDER, PLAYER_HOLDER, type WiredSubject } from '@volt/world';

interface WantedPlace {
  readonly page: string | undefined;
  readonly variableName?: string | undefined;
  readonly subject?: WiredSubject | undefined;
}

const INSPECTED_HOLDERS: ReadonlyMap<string, number> = new Map(
  [FURNITURE_HOLDER, PLAYER_HOLDER].map((holder) => [String(holder), holder]),
);
const OBJECT_ID = /^-?\d{1,9}$/;

const readSubject = (holderName = '', objectId = ''): WiredSubject | undefined => {
  const holder = INSPECTED_HOLDERS.get(holderName);
  return holder === undefined || !OBJECT_ID.test(objectId) ? undefined : { holder, objectId: Number(objectId) };
};

export const isRoomLogWanted = (place = ''): boolean => place.split('/', 1)[0] === 'logs';

export const readWantedPlace = (place = ''): WantedPlace => {
  const [action, page, ...rest] = place.split('/');
  if (action !== 'open') return { page: undefined };
  if (page === 'variable_overview') return { page, variableName: rest.join('/') };
  return page === 'inspection' ? { page, subject: readSubject(rest[0], rest[1]) } : { page };
};
