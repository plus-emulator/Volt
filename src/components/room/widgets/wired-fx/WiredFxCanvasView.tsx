import { IWiredVariableFxConfig, IWiredVariableFxStatus } from '@volt/renderer';
import { FC, useEffect, useRef, useState } from 'react';
import { markWiredFxCanvasDrawn } from './WiredFxCanvasDraws';
import { loadWiredFxAssets, WiredFxAssetProvider, wiredFxAssets } from './WiredFxAssets';
import { wiredFxColorTypeName, wiredFxWidthName } from './WiredFxColor';
import { WiredFxRenderer, WiredFxRendererContext } from './WiredFxRenderer';
import { createWiredFxRenderer } from './WiredFxRendererRegistry';

export interface WiredFxCanvasViewProps {
    config: IWiredVariableFxConfig;
    status: IWiredVariableFxStatus;
    min: number;
    max: number;
    progress: number;
}

const createContext = (assetProvider: WiredFxAssetProvider, props: WiredFxCanvasViewProps): WiredFxRendererContext => ({
    assetProvider,
    config: { rendererId: props.config.rendererId, color: wiredFxColorTypeName(props.config.colorId), width: wiredFxWidthName(props.config.widthId), extra: props.config.extra ?? {} },
    status: { value: Number(props.status.value), extra: props.status.extra ?? {}, isInitialize: props.status.initialize },
    effectiveMinValue: props.min,
    effectiveMaxValue: props.max,
    progress: props.progress
});

/** Draws one value with the native Variable FX renderer for its config, frame by frame on a canvas. */
export const WiredFxCanvasView: FC<WiredFxCanvasViewProps> = (props) => {
    const { config, status, min, max, progress } = props;
    const [assets, setAssets] = useState<WiredFxAssetProvider | null>(wiredFxAssets);
    const [failed, setFailed] = useState(false);
    const canvas = useRef<HTMLCanvasElement>(null);
    const renderer = useRef<{ key: string; instance: WiredFxRenderer } | null>(null);
    const rendererKey = JSON.stringify([config.rendererId, config.colorId, config.widthId, config.extra]);

    useEffect(() => {
        if (assets) return;

        let cancelled = false;

        loadWiredFxAssets()
            .then((loaded) => !cancelled && setAssets(loaded))
            .catch(() => !cancelled && setFailed(true));

        return () => {
            cancelled = true;
        };
    }, [assets]);

    useEffect(() => {
        if (!assets) return;

        let frame = 0;

        try {
            const context = createContext(assets, { config, status, min, max, progress });
            const now = performance.now();

            if (renderer.current?.key !== rendererKey) {
                const instance = createWiredFxRenderer(context);

                renderer.current = instance ? { key: rendererKey, instance } : null;
            }

            const active = renderer.current?.instance;

            if (!active) return;

            active.updateData(context, now);

            const draw = (time: number) => {
                const target = canvas.current;

                if (active.update(time) && target && active.frame.bitmapData) {
                    target.width = active.frame.width;
                    target.height = active.frame.height;
                    target.getContext('2d').drawImage(active.frame.bitmapData, 0, 0);
                    markWiredFxCanvasDrawn(target);
                }

                if (active.needsUpdate(time) || active.isContinuous) frame = requestAnimationFrame(draw);
            };

            draw(now);
            setFailed(false);
        } catch {
            renderer.current = null;
            setFailed(true);
        }

        return () => cancelAnimationFrame(frame);
    }, [assets, rendererKey, config, status, min, max, progress]);

    if (failed) return null;

    return <canvas ref={canvas} className="volt-wired-fx__canvas" data-testid="fx-canvas" width={0} height={0} />;
};
