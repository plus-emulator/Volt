import { Fragment, useState } from 'react';
import { localizeWithFallback } from '../../../api';
import contextIcon from '../../../assets/images/wired/native/icon_source_context.png';
import furniIcon from '../../../assets/images/wired/native/icon_source_furni.png';
import globalIcon from '../../../assets/images/wired/native/icon_source_global.png';
import userIcon from '../../../assets/images/wired/native/icon_source_users.png';
import atlas from '../../../assets/images/wired/native/source-selector/buttons.png';
import leftXml from '../../../assets/images/wired/native/source-selector/left.xml?raw';
import middleXml from '../../../assets/images/wired/native/source-selector/middle.xml?raw';
import rightXml from '../../../assets/images/wired/native/source-selector/right.xml?raw';
import { parseNativeSkin } from '../../mod-tools/native/NativeSkin';
import { NativeSkinView } from '../../mod-tools/native/NativeSkinView';
import { useWiredPalette, wiredPaletteAsset } from './WiredPaletteContext';

export type WiredSourceType = 'furni' | 'user' | 'global' | 'context';

// Package 25 NewSourceTypeOption: Util.lightenColor(type colour, active ? 1.26 : 1.55).
// These are the resulting RGB colours after AIR's byte-quantized HSL conversion.
const TYPES = {
    furni: { icon: furniIcon, width: 7, height: 11, selected: 0xe5be21, hover: 0xebcd57, key: 'furni', label: 'Furniture' },
    user: { icon: userIcon, width: 8, height: 10, selected: 0x30b233, hover: 0x48ce4b, key: 'users', label: 'Users' },
    global: { icon: globalIcon, width: 7, height: 7, selected: 0x25a6b1, hover: 0x31c7d5, key: 'global', label: 'Room' },
    context: { icon: contextIcon, width: 8, height: 10, selected: 0xda7828, hover: 0xe3985b, key: 'context', label: 'Context' }
};
const SKINS = { left: parseNativeSkin(leftXml), middle: parseNativeSkin(middleXml), right: parseNativeSkin(rightXml) };

/** Dark palettes lighten the active type by 1.62. */
const DARK_SELECTED: Record<WiredSourceType, number> = { furni: 0xedd163, user: 0x52d055, global: 0x3bcad7, context: 0xe59f67 };

export const wiredSourceTypeColor = (type: WiredSourceType, selected: boolean, hovered: boolean, dark = false) => selected ? (dark ? DARK_SELECTED[type] : TYPES[type].selected) : hovered ? TYPES[type].hover : 0xffffff;

/** NewSourceTypePicker gives the divider to an active neighbour before a hovered neighbour. */
export const wiredSourceSplitterColor = (left: WiredSourceType, right: WiredSourceType, value: WiredSourceType, hovered: WiredSourceType | null, dark = false, base = 0x919191) => {
    const leftActive = left === value;
    const rightActive = right === value;
    const color = leftActive || (!rightActive && left === hovered)
        ? wiredSourceTypeColor(left, leftActive, left === hovered, dark)
        : rightActive || right === hovered ? wiredSourceTypeColor(right, rightActive, right === hovered, dark) : 0xffffff;
    const channel = (shift: number) => Math.trunc((((color >> shift) & 255) * ((base >> shift) & 255)) / 255) << shift;

    return channel(16) | channel(8) | channel(0);
};
const hex = (color: number) => `#${color.toString(16).padStart(6, '0')}`;

interface WiredSourceTypeSelectorProps {
    types: WiredSourceType[];
    value: WiredSourceType;
    onChange: (type: WiredSourceType) => void;
    disabled?: boolean;
    /** Types drawn but not selectable, while the others stay usable. */
    disabledTypes?: WiredSourceType[];
    /** Tooltip per type instead of the source type text. */
    labels?: Partial<Record<WiredSourceType, string>>;
}

/** sourcetype_selector_view: 17px ends around a 7px icon, 14px middle buttons around an 8px icon, 1px dividers, 19px high. A button grows with its icon. */
export const WiredSourceTypeSelector = ({ types, value, onChange, disabled = false, disabledTypes = [], labels = {} }: WiredSourceTypeSelectorProps) => {
    const palette = useWiredPalette();
    const [hovered, setHovered] = useState<WiredSourceType | null>(null);
    const activeHover = disabled ? null : hovered;

    return (
        <div className="volt-wired__source-type-group" role="group" aria-label={localizeWithFallback('wiredfurni.params.variables.variable_selection', 'Variable selection:')} style={{ display: 'inline-flex', alignItems: 'center', gap: 0, height: 19, flexShrink: 0 }}>
            {types.map((type, index) => {
                const side = index === 0 ? 'left' : index === types.length - 1 ? 'right' : 'middle';
                const selected = value === type;
                const typeDisabled = disabled || disabledTypes.includes(type);
                const hovering = !typeDisabled && activeHover === type;
                const descriptor = TYPES[type];
                const width = descriptor.width + (side === 'middle' ? 6 : 10);
                const label = labels[type] ?? localizeWithFallback(`wiredfurni.params.sourcetype.${descriptor.key}`, descriptor.label);
                const color = wiredSourceTypeColor(type, selected, hovering, palette?.dark);
                return (
                    <Fragment key={type}>
                        <button
                            type="button"
                            className={`volt-wired__source-type-btn volt-wired__source-type-btn--${type} ${selected ? 'is-selected' : ''}`}
                            aria-label={label}
                            aria-pressed={selected}
                            title={label}
                            disabled={typeDisabled}
                            onMouseEnter={() => { if (!typeDisabled) setHovered(type); }}
                            onMouseLeave={() => setHovered(null)}
                            onClick={() => onChange(type)}
                            style={{ position: 'relative', display: 'block', width, minWidth: width, height: 19, minHeight: 19, border: 0, borderRadius: 0, margin: 0, padding: 0, background: 'transparent', flexShrink: 0 }}
                        >
                            <NativeSkinView skin={SKINS[side]} layout={`illumina_light_button_multi_${side}`} state={typeDisabled ? 'disabled' : selected ? 'pressed' : hovering ? 'hovering' : 'default'} atlas={wiredPaletteAsset(palette, 'button-multi', atlas)} width={width} height={19} color={color} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }} />
                            <img src={wiredPaletteAsset(palette, `icon-source-${descriptor.key}`, descriptor.icon)} alt="" draggable={false} style={{ position: 'absolute', left: side === 'left' ? 6 : side === 'right' ? 4 : 3, top: Math.trunc(10 - (descriptor.height + 1) / 2) + (selected ? 1 : 0), maxWidth: 'none', imageRendering: 'pixelated', filter: selected ? 'brightness(0.795)' : undefined, pointerEvents: 'none' }} />
                        </button>
                        {index < types.length - 1 && <span className="volt-wired__source-type-sep" aria-hidden="true" style={{ display: 'block', width: 1, height: 19, flexShrink: 0, background: `linear-gradient(to bottom, ${hex(wiredSourceSplitterColor(type, types[index + 1], value, activeHover, palette?.dark, palette?.split))} 0 18px, ${hex(palette?.menuEdge ?? 0xf2f2f2)} 18px 19px)` }} />}
                    </Fragment>
                );
            })}
        </div>
    );
};
