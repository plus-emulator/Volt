import { lazy } from 'solid-js';

export { PaintedImage } from '@volt/interface/painted-image';
export { PushButton } from '@volt/interface/push-button';

const loadParts = () => import('./parts-on-demand.ts');
export const CheckField = lazy(loadParts, { export: 'CheckField' });
export const FigureImage = lazy(loadParts, { export: 'FigureImage' });
export const IconCell = lazy(loadParts, { export: 'IconCell' });
export const LabelledField = lazy(loadParts, { export: 'LabelledField' });
export const LookButton = lazy(loadParts, { export: 'LookButton' });
export const NumberInput = lazy(loadParts, { export: 'NumberInput' });
export const ProgressBar = lazy(loadParts, { export: 'ProgressBar' });
export const RadioField = lazy(loadParts, { export: 'RadioField' });
export const RewardImage = lazy(loadParts, { export: 'RewardImage' });
export const SelectField = lazy(loadParts, { export: 'SelectField' });
export const SliderField = lazy(loadParts, { export: 'SliderField' });
export const TabBar = lazy(loadParts, { export: 'TabBar' });
export const TextField = lazy(loadParts, { export: 'TextField' });
export const VirtualGrid = lazy(loadParts, { export: 'VirtualGrid' });
export const VirtualList = lazy(loadParts, { export: 'VirtualList' });
export type {
  AvatarPart,
  FurniturePainter,
  LampSettings,
  FoundFurniture,
  FurnitureSearch,
  NewsKind,
  PartName,
  PlacedPart,
  ReplacedPart,
  RewardDescriber,
  RewardDescription,
} from '@volt/interface';
export { loadPanelArt } from '@volt/interface';
export { followTimeLeft } from './follow-time-left.ts';
export type * from './hotel-things.ts';
export {
  CREDITS as CREDITS_TYPE,
  type Guard,
  isDictionaryOf,
  isListOf,
  isMissingOr,
  isNothingOr,
  isNumber,
  isOneOf,
  isRecordOf,
  isText,
  isTrueOrFalse,
  type Reward,
  type WarehouseFurniture,
} from '@volt/world';
export type { ClientMessage, PluginMessenger, ServerMessage, ServerQuestion } from './messages.ts';
export type * from './plugin.ts';
