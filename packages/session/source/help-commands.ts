import {
  encodeAnswerHelpOffer,
  encodeAskForHelp,
  encodeCancelHelpRequest,
  encodeChangeDuty,
  encodeCheckPendingCase,
  encodeEndHelp,
  encodeInviteAsker,
  encodeRateHelp,
  encodeReportHelpPartner,
  encodeRequestAskerRoom,
  encodeSendHelpMessage,
  encodeShowHelpTyping,
} from '@volt/protocol/panel-packets.ts';
import { type HelpDesk, type HelpRequest, missAsker } from '@volt/world';
import { writeRequestType } from './help-request-types.ts';
import { createPanelApplier } from './packet-appliers.ts';
import type { PacketSender } from './packet-sender.ts';
import type { RoomDoors } from './snowstorm-commands.ts';

interface ChosenDuties {
  readonly canShowAround: boolean;
  readonly canAnswer: boolean;
  readonly canReviewChats: boolean;
}

export class HelpCommands {
  static readonly follow = createPanelApplier<HelpCommands>({
    askerRoomFound: (help, { roomId }) => help.#visit(roomId),
  });
  readonly #helpDesk: HelpDesk;
  readonly #doors: RoomDoors;
  readonly #send: PacketSender;

  constructor(helpDesk: HelpDesk, doors: RoomDoors, send: PacketSender) {
    this.#helpDesk = helpDesk;
    this.#doors = doors;
    this.#send = send;
  }

  readonly changeDuty = (isOnDuty: boolean, duties: ChosenDuties): void => {
    this.#send(encodeChangeDuty({ isOnDuty, ...duties }));
  };

  readonly checkPendingCase = (): void => {
    this.#send(encodeCheckPendingCase());
  };

  readonly closePendingCase = (): void => this.#helpDesk.showPendingCase(undefined);

  readonly ask = ({ kind, text }: HelpRequest): void => {
    this.#send(encodeAskForHelp({ requestType: writeRequestType(kind), text }));
  };

  readonly cancelRequest = (): void => {
    this.#send(encodeCancelHelpRequest());
  };

  readonly answerOffer = (isAccepted: boolean): void => {
    this.#send(encodeAnswerHelpOffer({ isAccepted }));
  };

  readonly say = (text: string): void => {
    this.#send(encodeSendHelpMessage({ text }));
  };

  readonly showTyping = (isTyping: boolean): void => {
    this.#send(encodeShowHelpTyping({ isTyping }));
  };

  readonly visitAsker = (): void => {
    this.#send(encodeRequestAskerRoom());
  };

  readonly inviteAsker = (): void => {
    this.#send(encodeInviteAsker());
  };

  readonly visitGuide = (roomId: number): void => this.#doors.enterRoom(roomId);

  readonly end = (): void => {
    this.#send(encodeEndHelp());
  };

  readonly report = (text: string): void => {
    this.#send(encodeReportHelpPartner({ text }));
    this.#helpDesk.leave();
  };

  readonly rate = (isRecommended: boolean): void => {
    this.#send(encodeRateHelp({ isRecommended }));
  };

  readonly close = (): void => this.#helpDesk.leave();

  #visit(roomId: number): void {
    if (roomId > 0) this.#doors.enterRoom(roomId);
    else this.#helpDesk.change(missAsker);
  }
}
