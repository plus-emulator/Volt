import { FC, useState } from 'react';
import { LocalizeText } from '../../../api';
import primaryIcon from '../../../assets/images/wired/native/furni_picks_1.png';
import secondaryIcon from '../../../assets/images/wired/native/furni_picks_2.png';
import atlas from '../../../assets/images/wired/illumina_light_button_unetched.png';
import xml from '../../../assets/images/wired/native/message_button_plain.xml?raw';
import { parseNativeSkin } from '../../mod-tools/native/NativeSkin';
import { NativeSkinView } from '../../mod-tools/native/NativeSkinView';
import { useWiredPalette, wiredPaletteAsset } from './WiredPaletteContext';
const skin = parseNativeSkin(xml);
// AIR MiniAssetIconButtonPreset selectedColor, then Util.lightenColor's byte-quantized HSL conversion.
const COLORS = { primary: { selected: 0x939844, hover: 0xabb14f }, secondary: { selected: 0x6168ad, hover: 0x7d83bb } };
const DARK_COLORS = { primary: { selected: 0xc2ca68, hover: 0xd0d78b }, secondary: { selected: 0xadb3df, hover: 0xdbdef1 } };

/** mini_button_view: 19x19 plain102 skin, centred13x15 icon at3,2; selected stays pressed. */
export const WiredFurniPickButton: FC<{ kind: 'primary' | 'secondary'; active: boolean; disabled?: boolean; onClick: () => void }> = ({ kind, active, disabled, onClick }) => {
    const palette = useWiredPalette();
    const [hover, setHover] = useState(false);
    const [pressed, setPressed] = useState(false);
    const colors = (palette?.dark ? DARK_COLORS : COLORS)[kind];
    const selected = active;
    const hovered = !disabled && hover;
    return <button type="button" className={`volt-wired__furni-pick-btn volt-wired__furni-pick-btn--${kind} ${selected ? 'is-selected' : ''}`} aria-label={`${LocalizeText('wiredfurni.params.furni_picking.tooltip')} ${kind === 'primary' ? 1 : 2}`} title={LocalizeText('wiredfurni.params.furni_picking.tooltip')} aria-pressed={active} disabled={disabled}
        style={{ position: 'relative', display: 'inline-block', flex: '0 0 19px', width: 19, height: 19, border: 0, padding: 0, background: 'transparent' }}
        onMouseEnter={() => setHover(true)} onMouseLeave={() => { setHover(false); setPressed(false); }} onPointerDown={() => setPressed(true)} onPointerUp={() => setPressed(false)} onClick={() => { if (!active) onClick(); }}>
        <NativeSkinView skin={skin} layout="illumina_light_button_plain" atlas={wiredPaletteAsset(palette, 'button', atlas)} width={19} height={19} state={selected || (!disabled && pressed) ? 'pressed' : hovered ? 'hovering' : 'default'} color={selected ? colors.selected : hovered ? colors.hover : 0xffffff} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }} />
        <img src={kind === 'primary' ? wiredPaletteAsset(palette, 'furni-picks-1', primaryIcon) : wiredPaletteAsset(palette, 'furni-picks-2', secondaryIcon)} alt="" draggable={false} style={{ position: 'absolute', left: 3, top: 2, width: 13, height: 15, objectFit: 'none', imageRendering: 'pixelated', pointerEvents: 'none', opacity: disabled ? 0.5 : undefined }} />
    </button>;
};

/** PressedButtonMiniAssetIconButtonPreset with a neutral asset: the same plain skin, always white (selectedColor 0xffffff). 19x19 unless `size` is set. */
export const WiredMiniIconButton: FC<{ icon: string; label: string; disabled?: boolean; size?: number; iconRect?: [number, number, number, number]; onClick: () => void }> = ({ icon, label, disabled, size = 19, iconRect = [3, 2, 13, 15], onClick }) => {
    const palette = useWiredPalette();
    const [hover, setHover] = useState(false);
    const [pressed, setPressed] = useState(false);
    const hovered = !disabled && hover;
    return <button type="button" className="volt-wired__mini-icon-btn" aria-label={label} title={label || undefined} disabled={disabled}
        style={{ position: 'relative', display: 'block', flex: `0 0 ${size}px`, width: size, height: size, border: 0, padding: 0, background: 'transparent' }}
        onMouseEnter={() => setHover(true)} onMouseLeave={() => { setHover(false); setPressed(false); }} onPointerDown={() => setPressed(true)} onPointerUp={() => setPressed(false)} onClick={onClick}>
        <NativeSkinView skin={skin} layout="illumina_light_button_plain" atlas={wiredPaletteAsset(palette, 'button', atlas)} width={size} height={size} state={!disabled && pressed ? 'pressed' : hovered ? 'hovering' : 'default'} color={0xffffff} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }} />
        <img src={icon} alt="" draggable={false} style={{ position: 'absolute', left: iconRect[0], top: iconRect[1], width: iconRect[2], height: iconRect[3], objectFit: 'none', imageRendering: 'pixelated', pointerEvents: 'none', opacity: disabled ? 0.5 : undefined }} />
    </button>;
};
