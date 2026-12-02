export const definePlugin = plugin => plugin;
export const defineTheme = theme => theme;

export const {
    Window, Button, Text, Tabs, Input, Checkbox, Flex, Column, ScrollArea, ProgressBar, LoadingSpinner, Place,
    Dropdown, Grid, FormGroup, Slider, AvatarImage, FurniImage, BadgeImage, PetImage, CurrencyIcon, VoltPart, ThemePicker,
    WiredSection, WiredNumberField, WiredCheckField, WiredChoiceField, WiredTeamField, WiredTextField
} = globalThis.__voltSharedModules['volt-plugin-sdk'];
