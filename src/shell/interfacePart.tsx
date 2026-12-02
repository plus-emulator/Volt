import { ComponentType, createContext, FC, Suspense, useContext, useEffect, useMemo } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import type { PartId, PartProps } from '../../packages/plugin-sdk';
import { localizeWithFallback } from '../api';
import { failThemePart, usePluginStatus } from '../plugins/pluginStatus';
import { createVoltStore } from '../state/createVoltStore';

/**
 * The Volt parts by id. The list of parts in `interfaceParts.tsx` fills it when it loads.
 * This file does not import that list, so a file that only draws a part does not pull the whole interface in.
 */
let voltParts: Readonly<Partial<Record<PartId, ComponentType<any>>>> = {};

export const setVoltParts = (parts: Readonly<Record<PartId, ComponentType<any>>>) => {
    voltParts = parts;
};

export const isPartId = (id: unknown): id is PartId => typeof id === 'string' && Object.hasOwn(voltParts, id);

/** The parts a theme drew in the place of Volt parts. */
export const usePartReplacements = createVoltStore<{ parts: Readonly<Partial<Record<PartId, ComponentType<any>>>> }>()(() => ({ parts: {} }));

const PartNotice: FC<{ id: PartId }> = ({ id }) => (
    <div data-volt-part="part-failed" className="pointer-events-none fixed bottom-[60px] left-[4px] z-[200] bg-black/75 px-[6px] py-[3px] text-[11px] text-white">
        {localizeWithFallback('volt.part.failed', `${id} stopped after an error.`)}
    </div>
);

const PART_WAIT_MS = 3_000;

/** Draws nothing while a theme part loads, so a part that loads fast never shows the Volt part first. A part that takes too long fails. */
const PartWait: FC<{ id: PartId }> = ({ id }) => {
    useEffect(() => {
        const timer = window.setTimeout(() => {
            console.error(`[theme] ${id}: the theme part is not drawn after ${PART_WAIT_MS / 1000} seconds, so Volt draws its own part`);
            failThemePart(id, new Error(`the part was not drawn after ${PART_WAIT_MS / 1000} seconds`));
        }, PART_WAIT_MS);

        return () => window.clearTimeout(timer);
    }, [id]);

    return null;
};

/**
 * The ids of all theme parts that are drawing around this point. A theme part can draw the Volt part of its own id inside itself, and two
 * theme parts that draw each other end at the Volt part instead of drawing each other for ever.
 */
const ThemePartContext = createContext<ReadonlySet<PartId>>(new Set());

type InterfacePartProps<Id extends PartId> = { id: Id } & PartProps[Id];

/** Draws a part, or the part a theme put in its place. Each one has its own guard, so an error stays inside the part. A failed theme part stays replaced by the Volt part. */
export const InterfacePart = <Id extends PartId>({ id, ...props }: InterfacePartProps<Id>) => {
    const Replacement: ComponentType<any> = usePartReplacements((state) => state.parts[id]);
    const hasFailed = usePluginStatus((state) => state.theme?.failedParts?.includes(id) ?? false);
    const drawingParts = useContext(ThemePartContext);
    const isInsideOwnReplacement = drawingParts.has(id);
    const drawingPartsInside = useMemo(() => new Set(drawingParts).add(id), [drawingParts, id]);
    const VoltPart = voltParts[id] as ComponentType<any>;
    // The keys keep the guard of the Volt part apart from the guard of the theme part, so it does not take over a caught error.
    const voltPart = (
        <ErrorBoundary key="volt" fallback={<PartNotice id={id} />} onError={(error) => console.error(`[parts] ${id}: the Volt part failed to draw`, error)}>
            <VoltPart {...props} />
        </ErrorBoundary>
    );

    if (!Replacement || hasFailed || isInsideOwnReplacement) return voltPart;

    const onThemePartError = (error: Error) => {
        console.error(`[theme] ${id}: the theme part failed to draw, so Volt draws its own part`, error);
        failThemePart(id, error);
    };

    return (
        <ErrorBoundary key="theme" fallback={null} onError={onThemePartError}>
            <Suspense fallback={<PartWait id={id} />}>
                <ThemePartContext value={drawingPartsInside}>
                    <Replacement {...props} />
                </ThemePartContext>
            </Suspense>
        </ErrorBoundary>
    );
};
