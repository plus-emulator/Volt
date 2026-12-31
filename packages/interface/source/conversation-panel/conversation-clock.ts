import { type Accessor, createContext } from 'solid-js';
import { createClock } from '../create-clock.ts';

const MILLISECONDS_PER_TICK = 10_000;

export const ConversationClock = createContext<Accessor<number>>(Date.now);

export const createConversationClock = (): Accessor<number> => createClock(MILLISECONDS_PER_TICK);
