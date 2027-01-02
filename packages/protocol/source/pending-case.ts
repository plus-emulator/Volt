import type { PacketReader } from './packet-reader.ts';

interface CaseHeading {
  readonly requestType: number;
  readonly secondsWaited: number;
  readonly isGuide: boolean;
}

interface PendingCase extends CaseHeading {
  readonly name: string;
  readonly figure: string;
  readonly text: string;
}

export interface PendingCaseAnswer {
  readonly status: number;
  readonly pendingCase: PendingCase | undefined;
}

const PENDING = 1;
const QUESTION = 1;
const BULLY_REPORT = 3;

const readDetails = (reader: PacketReader, heading: CaseHeading): PendingCase => {
  const isReview = heading.requestType === BULLY_REPORT;
  if (isReview && heading.isGuide) return { ...heading, name: '', figure: '', text: '' };
  return {
    ...heading,
    name: reader.readString(),
    figure: reader.readString(),
    text: isReview || heading.requestType === QUESTION ? reader.readString() : '',
  };
};

export const readPendingCaseAnswer = (reader: PacketReader): PendingCaseAnswer => {
  const status = reader.readInteger();
  if (status !== PENDING) return { status, pendingCase: undefined };
  const heading = {
    requestType: reader.readInteger(),
    secondsWaited: reader.readInteger(),
    isGuide: reader.readBoolean(),
  };
  return { status, pendingCase: readDetails(reader, heading) };
};
