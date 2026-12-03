export const definePlugin = plugin => plugin;
export const defineTheme = theme => theme;

// Each part is a pure read, so a build keeps only the parts that the plugin uses.
const pick = name => globalThis.__voltSharedModules['volt-plugin-sdk'][name];

export const Window = /* @__PURE__ */ pick('Window');
export const Button = /* @__PURE__ */ pick('Button');
export const Text = /* @__PURE__ */ pick('Text');
export const Tabs = /* @__PURE__ */ pick('Tabs');
export const Input = /* @__PURE__ */ pick('Input');
export const Checkbox = /* @__PURE__ */ pick('Checkbox');
export const Flex = /* @__PURE__ */ pick('Flex');
export const Column = /* @__PURE__ */ pick('Column');
export const ScrollArea = /* @__PURE__ */ pick('ScrollArea');
export const ProgressBar = /* @__PURE__ */ pick('ProgressBar');
export const LoadingSpinner = /* @__PURE__ */ pick('LoadingSpinner');
export const Place = /* @__PURE__ */ pick('Place');
export const Dropdown = /* @__PURE__ */ pick('Dropdown');
export const Grid = /* @__PURE__ */ pick('Grid');
export const FormGroup = /* @__PURE__ */ pick('FormGroup');
export const Slider = /* @__PURE__ */ pick('Slider');
export const AvatarImage = /* @__PURE__ */ pick('AvatarImage');
export const FurniImage = /* @__PURE__ */ pick('FurniImage');
export const BadgeImage = /* @__PURE__ */ pick('BadgeImage');
export const PetImage = /* @__PURE__ */ pick('PetImage');
export const CurrencyIcon = /* @__PURE__ */ pick('CurrencyIcon');
export const VoltPart = /* @__PURE__ */ pick('VoltPart');
export const ThemePicker = /* @__PURE__ */ pick('ThemePicker');
export const WiredSection = /* @__PURE__ */ pick('WiredSection');
export const WiredNumberField = /* @__PURE__ */ pick('WiredNumberField');
export const WiredCheckField = /* @__PURE__ */ pick('WiredCheckField');
export const WiredChoiceField = /* @__PURE__ */ pick('WiredChoiceField');
export const WiredTeamField = /* @__PURE__ */ pick('WiredTeamField');
export const WiredTextField = /* @__PURE__ */ pick('WiredTextField');

// Typed message names. They are plain values, so a build keeps its own copy.
export const toClient = name => Object.freeze({ kind: 'toClient', name });
export const fromClient = name => Object.freeze({ kind: 'fromClient', name });
export const request = name => Object.freeze({ kind: 'request', name });
export const defineMessages = messages => Object.freeze({ ...messages });
