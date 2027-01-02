import type { HelpRequestKind } from '@volt/world';

const REQUEST_TYPES: Readonly<Record<HelpRequestKind, number>> = { newcomerTour: 0, question: 1, tour: 2 };

export const writeRequestType = (kind: HelpRequestKind): number => REQUEST_TYPES[kind];

export const readRequestKind = (requestType: number): HelpRequestKind =>
  requestType === REQUEST_TYPES.question ? 'question' : requestType === REQUEST_TYPES.tour ? 'tour' : 'newcomerTour';
