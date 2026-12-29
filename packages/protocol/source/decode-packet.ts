import type { IncomingPacket } from './generated/incoming-packets.ts';
import { INCOMING_PACKET_READERS, PANEL_PACKET_HEADERS } from './generated/incoming-readers.ts';
import { readFrame, readHeader } from './read-frame.ts';

export const decodePacket = (frame: Uint8Array): IncomingPacket | undefined =>
  readFrame(frame, INCOMING_PACKET_READERS);

export const isPanelPacket = (frame: Uint8Array): boolean => PANEL_PACKET_HEADERS.has(readHeader(frame));
