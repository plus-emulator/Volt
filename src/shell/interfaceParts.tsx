import { ComponentType, FC, Suspense } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import type { PartId, PartProps } from '../../packages/plugin-sdk';
import { localizeWithFallback } from '../api';
import { NavigatorView } from '../components/navigator/NavigatorView';
import { ToolbarView } from '../components/toolbar/ToolbarView';
import { addThemeProblem, usePluginStatus } from '../plugins/pluginStatus';
import { createVoltStore } from '../state/createVoltStore';

/** The parts of the interface that a theme can replace. The ids are part of the contract. */
export const VOLT_PARTS: { readonly [Id in PartId]: ComponentType<PartProps[Id]> } = {
    'core.toolbar': ToolbarView,
    'core.navigator': NavigatorView
};

export const isPartId = (id: unknown): id is PartId => typeof id === 'string' && Object.hasOwn(VOLT_PARTS, id);

/** The parts a theme drew in the place of Volt parts. */
export const usePartReplacements = createVoltStore<{ parts: Readonly<Partial<Record<PartId, ComponentType<any>>>> }>()(() => ({ parts: {} }));

const PartNotice: FC<{ id: PartId }> = ({ id }) => (
    <div data-volt-part="part-failed" className="pointer-events-none fixed bottom-[60px] left-[4px] z-[200] bg-black/75 px-[6px] py-[3px] text-[11px] text-white">
        {localizeWithFallback('volt.part.failed', `${id} stopped after an error.`)}
    </div>
);

type InterfacePartProps<Id extends PartId> = { id: Id } & PartProps[Id];

/** Draws a part, or the part a theme put in its place. Each one has its own guard, so an error stays inside the part. */
export const InterfacePart = <Id extends PartId>({ id, ...props }: InterfacePartProps<Id>) => {
    const Replacement: ComponentType<any> = usePartReplacements((state) => state.parts[id]);
    const VoltPart = VOLT_PARTS[id] as ComponentType<any>;
    const voltPart = (
        <ErrorBoundary fallback={<PartNotice id={id} />} onError={(error) => console.error(`[parts] ${id}: the Volt part failed to draw`, error)}>
            <VoltPart {...props} />
        </ErrorBoundary>
    );

    if (!Replacement) return voltPart;

    const onThemePartError = (error: Error) => {
        console.error(`[theme] ${id}: the theme part failed to draw, so Volt draws its own part`, error);

        const theme = usePluginStatus.getState().theme;

        if (theme) addThemeProblem(theme.id, id, error);
    };

    return (
        <ErrorBoundary fallback={voltPart} onError={onThemePartError}>
            <Suspense fallback={null}>
                <Replacement {...props} />
            </Suspense>
        </ErrorBoundary>
    );
};
