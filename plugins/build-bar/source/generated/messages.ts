import {
  type ClientMessage,
  type ServerQuestion,
  isListOf,
  isNumber,
  isRecordOf,
  isText,
  isTrueOrFalse,
} from '@volt/plugin-api';

export interface AddRequest {
  readonly name: string;
}

export interface BarAnswer {
  readonly error: string;
  readonly profiles: readonly ProfileView[];
  readonly active: number;
  readonly mostProfiles: number;
  readonly longestName: number;
}

export interface ClearSlotRequest {
  readonly profileId: number;
  readonly slot: number;
}

export interface OpenRequest {
  readonly firstName: string;
}

export interface ProfileView {
  readonly id: number;
  readonly name: string;
  readonly slots: readonly SlotView[];
}

export interface RemoveRequest {
  readonly profileId: number;
}

export interface RenameRequest {
  readonly profileId: number;
  readonly name: string;
}

export interface SelectRequest {
  readonly profileId: number;
}

export interface SetSlotRequest {
  readonly profileId: number;
  readonly furni: SlotView;
}

export interface SlotView {
  readonly slot: number;
  readonly offerId: number;
  readonly typeId: number;
  readonly wall: boolean;
  readonly param: string;
  readonly direction: number;
  readonly state: number;
}

export interface UseMessage {
  readonly typeId: number;
  readonly hasHeight: boolean;
  readonly height: number;
  readonly state: number;
}

const isSlotView = isRecordOf<SlotView>({
  slot: isNumber,
  offerId: isNumber,
  typeId: isNumber,
  wall: isTrueOrFalse,
  param: isText,
  direction: isNumber,
  state: isNumber,
});

const isProfileView = isRecordOf<ProfileView>({ id: isNumber, name: isText, slots: isListOf(isSlotView) });

const isBarAnswer = isRecordOf<BarAnswer>({
  error: isText,
  profiles: isListOf(isProfileView),
  active: isNumber,
  mostProfiles: isNumber,
  longestName: isNumber,
});

export const tellUse = (content: UseMessage): ClientMessage => ({ name: 'buildbar.use', content });

export const askAdd = (content: AddRequest): ServerQuestion<BarAnswer> => ({
  name: 'buildbar.add',
  content,
  isAnswer: isBarAnswer,
});

export const askClearSlot = (content: ClearSlotRequest): ServerQuestion<BarAnswer> => ({
  name: 'buildbar.clear_slot',
  content,
  isAnswer: isBarAnswer,
});

export const askOpen = (content: OpenRequest): ServerQuestion<BarAnswer> => ({
  name: 'buildbar.open',
  content,
  isAnswer: isBarAnswer,
});

export const askRemove = (content: RemoveRequest): ServerQuestion<BarAnswer> => ({
  name: 'buildbar.remove',
  content,
  isAnswer: isBarAnswer,
});

export const askRename = (content: RenameRequest): ServerQuestion<BarAnswer> => ({
  name: 'buildbar.rename',
  content,
  isAnswer: isBarAnswer,
});

export const askSelect = (content: SelectRequest): ServerQuestion<BarAnswer> => ({
  name: 'buildbar.select',
  content,
  isAnswer: isBarAnswer,
});

export const askSetSlot = (content: SetSlotRequest): ServerQuestion<BarAnswer> => ({
  name: 'buildbar.set_slot',
  content,
  isAnswer: isBarAnswer,
});
