import { GetRoomEngine, GetSessionDataManager } from '@volt/renderer';
import { FC } from 'react';
import { IsTouchLayout, LocalizeText, resolveWiredStyle, useVoltLayout, wiredStyleClassName } from '../../../../../api';
import placeholderIcon from '../../../../../assets/images/cinematic/placeholder-furni-small.png';
import { VoltCardView } from '../../../../../common';
import { useWiredTools } from '../../../../../hooks';
import { useThemeLookActive } from '../../../../../plugins/useThemeLookActive';
import { WiredNativeContext } from '../../WiredNativeContext';
import { useWiredFrameTheme } from '../../useWiredFrameTheme';
import { WiredPaletteProvider } from '../../WiredPaletteContext';
import { WiredShellButton, WiredShellHeaderView } from '../../WiredShellHeaderView';
import { WIRED_SOFT_TEXT_COLOR } from '../../WiredSurface';
import { WiredCenteredText } from '../../WiredText';

/** The packs in the order the picker lists them: the two video game packs first. */
export const TRAX_PACK_IDS: number[] = [80, 81, ...Array.from({ length: 72 }, (_, index) => index + 1)];

export const DEFAULT_TRAX_PACK = 80;

export const traxPackIconUrl = (packId: number): string | null => {
    const data = GetSessionDataManager().getFloorItemDataByName(`sound_set_${packId}`);

    return data ? GetRoomEngine().getFurnitureFloorIconUrl(data.id) : null;
};

export const traxPackName = (packId: number): string => {
    const data = GetSessionDataManager().getFloorItemDataByName(`sound_set_${packId}`);

    if (data?.name && data.name !== '?') return data.name;

    const product = GetSessionDataManager().getProductData(`A0 sound_set_${packId}`);

    if (product?.name && product.name !== '?') return product.name;

    return LocalizeText('wiredfurni.params.trax_sound.pack_name', ['id'], [String(packId)]);
};

/** A 40x40 box with the pack's furni icon centred in it, or the placeholder cube when the pack has no furni data. */
export const TraxPackIcon: FC<{ packId: number }> = ({ packId }) => {
    const url = traxPackIconUrl(packId) ?? placeholderIcon;

    return (
        <div style={{ position: 'relative', width: 40, height: 40, flex: '0 0 40px' }}>
            <img
                alt=""
                draggable={false}
                src={url}
                style={{ position: 'absolute', visibility: 'hidden', imageRendering: 'pixelated' }}
                onLoad={({ currentTarget: icon }) => {
                    icon.style.left = `${Math.trunc((40 - icon.naturalWidth) / 2)}px`;
                    icon.style.top = `${Math.trunc((40 - icon.naturalHeight) / 2)}px`;
                    icon.style.visibility = 'visible';
                }}
                onError={(event) => {
                    if (!event.currentTarget.src.endsWith(placeholderIcon)) event.currentTarget.src = placeholderIcon;
                }}
            />
        </div>
    );
};

/** "Pick a Trax pack": 360 wide, three tiles per row with a 6px right pad, in a scroll list 366 high inside a 6px pad. */
export const WiredTraxPackPickerView: FC<{ onPick: (packId: number) => void; onClose: () => void }> = ({ onPick, onClose }) => {
    const isTouch = IsTouchLayout(useVoltLayout());
    const hasThemeLook = useThemeLookActive();
    const { activeWiredStyle } = useWiredTools();
    const shellStyle = resolveWiredStyle(activeWiredStyle);
    const { theme, className: paletteClass, style: paletteStyle } = useWiredFrameTheme(shellStyle);
    const title = LocalizeText('wiredfurni.params.trax_sound.picker_title');

    return (
        <WiredNativeContext.Provider value={shellStyle === 'illumina'}>
        <WiredPaletteProvider theme={theme}>
            <VoltCardView
                windowName="wired-trax-pack-picker"
                className={`volt-wired volt-wired--official ${wiredStyleClassName(shellStyle)} ${paletteClass}`}
                theme="primary-slim"
                isResizable={false}
                touchPresentation={isTouch ? 'half' : undefined}
                style={isTouch ? undefined : { ...paletteStyle, width: 360, minWidth: 360, maxWidth: 360 }}
            >
                <div role="dialog" aria-label={title}>
                    <WiredShellHeaderView shellStyle={shellStyle} title={title} onClose={onClose} menuItems={[]} showMenu={false} />
                    <div style={{ padding: 6 }}>
                        <div className={`volt-wired__scroll is-overflowing ${hasThemeLook ? '' : 'has-native-bar'}`} style={{ height: 366 }}>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 6, paddingRight: 6 }}>
                                {TRAX_PACK_IDS.map((packId) => {
                                    const name = traxPackName(packId);

                                    return (
                                        <WiredShellButton
                                            key={packId}
                                            className="volt-wired__trax-tile"
                                            shellStyle={shellStyle}
                                            title={name}
                                            style={{ height: 'auto', padding: 6 }}
                                            onClick={() => onPick(packId)}
                                        >
                                            <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 3, height: 75 }}>
                                                <TraxPackIcon packId={packId} />
                                                {hasThemeLook ? (
                                                    <span className="volt-wired__trax-name">{name}</span>
                                                ) : (
                                                    <WiredCenteredText bold color={theme?.palette.soft ?? WIRED_SOFT_TEXT_COLOR} maxLines={2} text={name} />
                                                )}
                                            </span>
                                        </WiredShellButton>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>
            </VoltCardView>
        </WiredPaletteProvider>
        </WiredNativeContext.Provider>
    );
};
