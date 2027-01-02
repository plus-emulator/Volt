import { createContext } from 'solid-js';
import type { LinkControls } from '../link-controls.ts';

export const ChatLinks = createContext<Pick<LinkControls, 'follow'> | undefined>(undefined);
