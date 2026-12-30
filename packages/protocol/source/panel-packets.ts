export * from './generated/outgoing-panel-packets.ts';
import type { IncomingPacket } from './generated/incoming-packets.ts';
import { PANEL_PACKET_READERS } from './generated/panel-readers.ts';
import { readFrame } from './read-frame.ts';

export const decodePanelPacket = (frame: Uint8Array): IncomingPacket | undefined =>
  readFrame(frame, PANEL_PACKET_READERS);
