import {
  encodeChooseLinkNetwork,
  encodeCreateLinkNetwork,
  encodeDeleteLinkNetwork,
  encodeRenameLinkNetwork,
  encodeRequestLink,
  encodeRequestLinkConnections,
} from '@volt/protocol/panel-packets.ts';
import type { WiredLink, WiredLinks } from '@volt/world';
import type { PacketSender } from './packet-sender.ts';

type LinkChoice = Pick<WiredLink, 'furnitureId' | 'isHearingOwnRoom' | 'networkId'>;

export class LinkCommands {
  readonly #links: WiredLinks;
  readonly #send: PacketSender;

  constructor(links: WiredLinks, send: PacketSender) {
    this.#links = links;
    this.#send = send;
  }

  readonly close = (): void => this.#links.close();

  readonly request = (furnitureId: number): void => this.#send(encodeRequestLink({ furnitureId }));

  readonly choose = ({ furnitureId, isHearingOwnRoom, networkId }: LinkChoice): void =>
    this.#send(encodeChooseLinkNetwork({ furnitureId, networkId, isHearingOwnRoom }));

  readonly createNetwork = (furnitureId: number, name: string): void =>
    this.#send(encodeCreateLinkNetwork({ furnitureId, name }));

  readonly renameNetwork = (furnitureId: number, networkId: string, name: string): void =>
    this.#send(encodeRenameLinkNetwork({ furnitureId, networkId, name }));

  readonly deleteNetwork = (furnitureId: number, networkId: string): void =>
    this.#send(encodeDeleteLinkNetwork({ furnitureId, networkId }));

  readonly requestConnections = (furnitureId: number, networkId: string): void => {
    this.#links.awaitConnections();
    this.#send(encodeRequestLinkConnections({ furnitureId, networkId }));
  };
}
