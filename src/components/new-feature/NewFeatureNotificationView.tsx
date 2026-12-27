import { FC, MouseEvent, useState } from 'react';
import { LocalizeText } from '../../api';
import borderNine from '../../assets/images/habbo-skin/slices/border-ubuntu-9-base.png';
import cursedDragonAdoptionIcon from '../../assets/images/cursed-dragon-adoption/icon.png';
import commonCloseX from '../../assets/images/new-feature/common_close_x.png';
import rewardTrackSmallIcon from '../../assets/images/new-feature/reward_track_small_icon.png';
import { useTintedSkin } from '../../common';
import { NativeText } from '../../common/native-text/NativeText';
import { disposeNewFeatureBar, getNewFeatureString as getString, openNewFeatureLink, useNewFeatureStore } from './newFeatureStore';

const BG_COLOR_NORMAL = 0x686661;
const LINK_COLOR_NORMAL = 0xffffff;
const LINK_COLOR_HIGHLIGHT = 0xbae1f9;
const ICON_SIZE = 20;
// The desc text window of new_feature_notification_promo_xml.
const DESC_STYLE = { color: LINK_COLOR_NORMAL, underline: true, kerning: false, sharpness: 0, thickness: 0 };

// The client's own bitmaps that notifications.new_feature.image.<key> can name; anything else is read as a url.
const NEW_FEATURE_IMAGES: Record<string, string> = {
    cursed_dragon_adoption_icon: cursedDragonAdoptionIcon,
    reward_track_small_icon: rewardTrackSmallIcon
};

// ColorConverter.hexToUint: "#8b5fa6" or "0x8b5fa6".
const parseColor = (value: string): number =>
{
    const color = parseInt(value.replace(/^#|^0x/i, ''), 16);

    return isNaN(color) ? BG_COLOR_NORMAL : color;
};

const getImageUrl = (value: string): string =>
{
    if (!value) return null;

    if (NEW_FEATURE_IMAGES[value]) return NEW_FEATURE_IMAGES[value];

    return /^(https?:)?\/\//.test(value) || value.includes('/') ? value : null;
};

/** One new-feature bar in the toolbar extension column (NewFeatureNotification.as). `NewFeatureJobs` keeps its state and opens its link. */
export const NewFeatureNotificationView: FC<{ featureKey: string }> = ({ featureKey }) =>
{
    const [type] = useState(() => getString(`notifications.new_feature.type.${ featureKey }`) || 'normal');
    const isShown = useNewFeatureStore((state) => {
        const bar = state.bars[featureKey];

        return !!bar?.isReady && (!bar.claimId || bar.isClaimChecked);
    });
    const isCancelVisible = useNewFeatureStore((state) => state.bars[featureKey]?.isCancelVisible ?? false);
    const [isHovering, setIsHovering] = useState(false);
    const [iconSize, setIconSize] = useState<{ width: number; height: number }>(null);
    const color = parseColor(getString(`notifications.new_feature.color.${ featureKey }`) || '#686661');
    const borderImage = useTintedSkin(borderNine, color);

    // Only the promo layout (new_feature_notification_promo_xml) is drawn so far.
    if (!isShown || type !== 'promo') return null;

    const imageUrl = getImageUrl(getString(`notifications.new_feature.image.${ featureKey }`));

    const onCancel = (event: MouseEvent) =>
    {
        event.stopPropagation();
        disposeNewFeatureBar(featureKey);
    };

    return (
        <div
            className={`volt-new-feature-promo${ isHovering ? ' is-hovering' : '' }`}
            role="button"
            style={borderImage ? undefined : { visibility: 'hidden' }}
            onClick={() => openNewFeatureLink(featureKey)}
            onMouseEnter={() => setIsHovering(true)}
            onMouseLeave={() => setIsHovering(false)}
        >
            <svg aria-hidden="true" className="volt-new-feature-promo-filters">
                <filter colorInterpolationFilters="sRGB" id="volt-new-feature-hover">
                    <feComponentTransfer>
                        <feFuncR intercept={30 / 255} slope={1.1} type="linear" />
                        <feFuncG intercept={30 / 255} slope={1.1} type="linear" />
                        <feFuncB intercept={30 / 255} slope={1.1} type="linear" />
                    </feComponentTransfer>
                </filter>
                <filter colorInterpolationFilters="sRGB" id="volt-new-feature-pressed">
                    <feComponentTransfer>
                        <feFuncR slope={0.8} type="linear" />
                        <feFuncG slope={0.8} type="linear" />
                        <feFuncB slope={0.8} type="linear" />
                    </feComponentTransfer>
                </filter>
            </svg>
            <div aria-hidden="true" className="volt-new-feature-promo-border" style={borderImage ? { borderImageSource: borderImage } : undefined} />
            {imageUrl && (
                <div className="volt-new-feature-promo-icon">
                    {/* BitmapDataRenderer centres with int((20 - size) / 2). */}
                    <img
                        alt=""
                        draggable={false}
                        src={imageUrl}
                        style={iconSize ? { left: Math.trunc((ICON_SIZE - iconSize.width) / 2), top: Math.trunc((ICON_SIZE - iconSize.height) / 2) } : { visibility: 'hidden' }}
                        onLoad={(event) => setIconSize({ width: event.currentTarget.naturalWidth, height: event.currentTarget.naturalHeight })}
                    />
                </div>
            )}
            <div className="volt-new-feature-promo-desc">
                <NativeText
                    transparent
                    clipToWindow
                    background={color}
                    maxWidth={148}
                    overrides={{ ...DESC_STYLE, color: isHovering ? LINK_COLOR_HIGHLIGHT : LINK_COLOR_NORMAL }}
                    text={LocalizeText(`notifications.new_feature.${ featureKey }.desc`)}
                    textStyle="u_regular"
                />
            </div>
            {isCancelVisible && (
                <button aria-label="close" className="volt-new-feature-promo-cancel" type="button" onClick={onCancel}>
                    <img alt="" draggable={false} src={commonCloseX} />
                </button>
            )}
        </div>
    );
};
