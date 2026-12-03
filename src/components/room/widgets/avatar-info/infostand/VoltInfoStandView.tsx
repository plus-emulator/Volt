import { createContext, FC, ReactNode, useContext } from 'react';
import type { PartProps } from '../../../../../../packages/plugin-sdk';

/** The info stand that Volt draws for the clicked object. The part reads it here, because its props hold only public data. */
export const VoltInfoStandContext = createContext<ReactNode>(null);

/** The Volt part `core.infostand`. */
export const VoltInfoStandView: FC<PartProps['core.infostand']> = () => useContext(VoltInfoStandContext);
