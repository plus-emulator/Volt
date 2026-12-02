import { FC } from 'react';
import { lazyWindow } from '../../common/lazyWindow';
import { useWiredTransactionLogsStore } from '../../state/wiredTransactionLogsStore';

const LazyWiredTransactionLogsWindow = lazyWindow(
    () => import('./WiredTransactionLogsWindow').then((module) => ({ default: module.WiredTransactionLogsWindow })),
    'WiredTransactionLogs'
);

export const WiredTransactionLogsView: FC = () => {
    const data = useWiredTransactionLogsStore((state) => state.data);
    const close = useWiredTransactionLogsStore((state) => state.close);

    if (!data) return null;

    return <LazyWiredTransactionLogsWindow data={data} onChunkError={close} onClose={close} />;
};
