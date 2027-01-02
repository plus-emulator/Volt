import { followMedia } from './follow-media.ts';

export const IS_TOUCH = matchMedia('(pointer: coarse)').matches;

export const IS_PHONE = matchMedia('(pointer: coarse) and ((width < 37.5rem) or (height < 37.5rem))').matches;

export const isNarrowPage = followMedia('(width < 48rem)');

export const isUprightPhone = followMedia('(pointer: coarse) and (width < 37.5rem)');
