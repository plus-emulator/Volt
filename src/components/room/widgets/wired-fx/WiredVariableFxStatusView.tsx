import { IWiredVariableFxConfig } from '@volt/renderer';
import { FC, useEffect, useState } from 'react';
import { resolveWiredVariableFxColor, resolveWiredVariableFxRange, WIRED_FX_RENDERER, wiredVariableFxProgress, wiredVariableFxVisibleUntil } from '../../../../api';
import { IWiredVariableFxStatusEntry } from '../../../../hooks';
import { WiredFxCanvasView } from './WiredFxCanvasView';
import { hasWiredFxRenderer } from './WiredFxRendererRegistry';
import { WiredMaskedHeartView, WiredStackedHeartsView } from './WiredNativeHeartsView';
import { stackedHeartCount } from './WiredStackedHearts';

export interface WiredVariableFxStatusViewProps {
    config: IWiredVariableFxConfig;
    entry: IWiredVariableFxStatusEntry;
    hovered?: boolean;
}

/** One drawn value, with the native renderer for the config's renderer id. */
export const WiredVariableFxStatusView: FC<WiredVariableFxStatusViewProps> = (props) => {
    const { config, entry, hovered = false } = props;
    const [, setTick] = useState(0);
    const visibility = wiredVariableFxVisibleUntil(config, entry.visibleUntil ?? 0, Date.now(), hovered);

    // "Show while changing": re-render once the show duration since the last change has passed.
    useEffect(() => {
        if (visibility.until === null || !visibility.visible) return;

        const timer = window.setTimeout(() => setTick((tick) => tick + 1), Math.max(0, visibility.until - Date.now()) + 10);

        return () => window.clearTimeout(timer);
    }, [visibility.until, visibility.visible]);

    if (!visibility.visible) return null;

    const status = entry.status;
    const range = resolveWiredVariableFxRange(config, status);
    const progress = wiredVariableFxProgress(status.value, range.min, range.max);
    const rootClass = `volt-wired-fx volt-wired-fx--renderer-${config.rendererId}`;

    if (hasWiredFxRenderer(config.rendererId)) {
        return (
            <div className={rootClass} data-testid="fx-status">
                <WiredFxCanvasView config={config} status={status} min={Number(range.min)} max={Number(range.max)} progress={progress} />
            </div>
        );
    }

    const color = resolveWiredVariableFxColor(config, status) ?? '#df291e';
    const metallic = config.colorId >= 100 && config.colorId <= 104;

    switch (config.rendererId) {
        case WIRED_FX_RENDERER.STACKED_HEALTH_POINTS:
            return (
                <div className={rootClass} data-testid="fx-status">
                    <WiredStackedHeartsView count={stackedHeartCount(status.value, range.min, range.max, config.widthId)} widthId={config.widthId} color={color} metallic={metallic} initialize={status.initialize} />
                </div>
            );
        case WIRED_FX_RENDERER.MASKED_HEART_FILL:
            return (
                <div className={rootClass} data-testid="fx-status">
                    <WiredMaskedHeartView progress={progress} initialize={status.initialize} color={color} metallic={metallic} />
                </div>
            );
        default:
            return null;
    }
};
