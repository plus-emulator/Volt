import { FC, useCallback } from 'react';
import { lazyWindow } from '../../common/lazyWindow';
import { useHelp } from '../../hooks';
import { useHelpWindowStore } from '../../state';

const LazyHelpWindow = lazyWindow(
    () => import('./HelpWindow').then((module) => ({ default: module.HelpWindow })),
    'Help'
);
const LazySanctionSatusView = lazyWindow(
    () => import('./views/SanctionStatusView').then((module) => ({ default: module.SanctionSatusView })),
    'SanctionStatus'
);

/** The help window and the sanction status. The `help/` link and the name change window run in `HelpJobs`. */
export const HelpView: FC = () => {
    const isVisible = useHelpWindowStore((state) => state.isVisible);
    const setIsVisible = useHelpWindowStore((state) => state.setVisible);
    const { activeReport, setActiveReport, sanctionInfo = null, setSanctionInfo = null } = useHelp();
    const hasActiveReport = activeReport !== null;
    const isOpen = isVisible || hasActiveReport;

    const onClose = useCallback(() => {
        setActiveReport(null);
        setIsVisible(false);
    }, [setActiveReport, setIsVisible]);

    const closeSanctionStatus = useCallback(() => setSanctionInfo?.(null), [setSanctionInfo]);

    return (
        <>
            {isOpen && <LazyHelpWindow isVisible={isVisible} onChunkError={onClose} onClose={onClose} setIsVisible={setIsVisible} />}
            {sanctionInfo && <LazySanctionSatusView onChunkError={closeSanctionStatus} />}
        </>
    );
};
