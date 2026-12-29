import { type Accessor, createContext } from 'solid-js';

const NO_CALL: Accessor<unknown> = () => undefined;

export const PanelCall = createContext(NO_CALL);
