import {
  type ClientMessage,
  type ServerMessage,
  type ServerQuestion,
  isListOf,
  isNumber,
  isRecordOf,
  isText,
  isTrueOrFalse,
} from '@volt/plugin-api';

export interface AddRequest {
  readonly name: string;
  readonly friend: number;
}

export interface CategoriesAnswer {
  readonly error: string;
  readonly categories: readonly CategoryView[];
  readonly friendCategoryId: number;
  readonly mostCategories: number;
  readonly longestName: number;
}

export interface CategoryView {
  readonly id: number;
  readonly name: string;
}

export interface ListRequest {
  readonly friend: number;
}

export interface MoveRequest {
  readonly friend: number;
  readonly categoryId: number;
}

export interface RemoveRequest {
  readonly categoryId: number;
  readonly friend: number;
}

export interface RenameRequest {
  readonly categoryId: number;
  readonly name: string;
  readonly friend: number;
}

export interface TypeMessage {
  readonly friend: number;
  readonly typing: boolean;
}

export interface TypingMessage {
  readonly friend: number;
  readonly name: string;
  readonly typing: boolean;
}

const isTypingMessage = isRecordOf<TypingMessage>({ friend: isNumber, name: isText, typing: isTrueOrFalse });

const isCategoryView = isRecordOf<CategoryView>({ id: isNumber, name: isText });

const isCategoriesAnswer = isRecordOf<CategoriesAnswer>({
  error: isText,
  categories: isListOf(isCategoryView),
  friendCategoryId: isNumber,
  mostCategories: isNumber,
  longestName: isNumber,
});

export const typingMessage: ServerMessage<TypingMessage> = {
  name: 'friendcategories.typing',
  isContent: isTypingMessage,
};

export const tellType = (content: TypeMessage): ClientMessage => ({ name: 'friendcategories.type', content });

export const askAdd = (content: AddRequest): ServerQuestion<CategoriesAnswer> => ({
  name: 'friendcategories.add',
  content,
  isAnswer: isCategoriesAnswer,
});

export const askList = (content: ListRequest): ServerQuestion<CategoriesAnswer> => ({
  name: 'friendcategories.list',
  content,
  isAnswer: isCategoriesAnswer,
});

export const askMove = (content: MoveRequest): ServerQuestion<CategoriesAnswer> => ({
  name: 'friendcategories.move',
  content,
  isAnswer: isCategoriesAnswer,
});

export const askRemove = (content: RemoveRequest): ServerQuestion<CategoriesAnswer> => ({
  name: 'friendcategories.remove',
  content,
  isAnswer: isCategoriesAnswer,
});

export const askRename = (content: RenameRequest): ServerQuestion<CategoriesAnswer> => ({
  name: 'friendcategories.rename',
  content,
  isAnswer: isCategoriesAnswer,
});
