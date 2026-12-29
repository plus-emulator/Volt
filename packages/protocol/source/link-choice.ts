import type { PacketReader } from './packet-reader.ts';

interface LinkChoice {
  readonly networkId: string;
  readonly isHearingOwnRoom: boolean;
}

export type OptionalLinkChoice = LinkChoice | undefined;

export const readOptionalLinkChoice = (reader: PacketReader): OptionalLinkChoice =>
  reader.readBoolean() ? { networkId: reader.readString(), isHearingOwnRoom: reader.readBoolean() } : undefined;
