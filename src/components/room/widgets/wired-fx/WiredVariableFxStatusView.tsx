import { IWiredVariableFxConfig } from '@volt/renderer';
import { FC } from 'react';
import { resolveWiredVariableFxRange, WIRED_FX_RENDERER, wiredVariableFxProgress } from '../../../../api';
import { IWiredVariableFxStatusEntry } from '../../../../hooks';
import { WiredFxCanvasView } from './WiredFxCanvasView';
import { resolveWiredFxTargetPaintColor, wiredFxColorTypeName } from './WiredFxColor';
import { hasWiredFxRenderer } from './WiredFxRendererRegistry';
import { WiredMaskedHeartView, WiredStackedHeartsView } from './WiredNativeHeartsView';
import { stackedHeartCount } from './WiredStackedHearts';

export interface WiredVariableFxStatusViewProps {
    config: IWiredVariableFxConfig;
    entry: IWiredVariableFxStatusEntry;
}

/** One drawn value, with the native renderer for the config's renderer id. */
export const WiredVariableFxStatusView: FC<WiredVariableFxStatusViewProps> = (props) => {
    const { config, entry } = props;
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

    const paint = resolveWiredFxTargetPaintColor(wiredFxColorTypeName(config.colorId), config.extra, progress, status.extra);
    const color = `#${paint.rgb.toString(16).padStart(6, '0')}`;
    const metallic = paint.isMetallic;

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
