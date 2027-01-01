import type { Wired } from '@volt/world';
import { createPanelApplier } from './packet-appliers.ts';

export const applyWiredPacket = createPanelApplier<Wired>({
  wiredSaved: (wired) => wired.answer({ kind: 'saved' }),
  wiredRefused: (wired, { details, reason }) =>
    wired.answer({ kind: 'refused', reason, details: new Map(details.map(({ name, value }) => [name, value])) }),
  wiredKeyCreated: (wired, { isReadKey, key }) => wired.answer({ kind: 'keyCreated', isReadKey, key }),
  wiredVariablesChanged: (wired, packet) => wired.changeVariables(packet),
});
