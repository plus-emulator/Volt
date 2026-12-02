import { WiredTransactionLogListEvent } from '@volt/renderer';
import { FC } from 'react';
import { useMessageEvent } from '../../hooks';
import { useWiredTransactionLogsStore } from '../../state/wiredTransactionLogsStore';
import { WIRED_TRANSACTION_LOGS_PAGE_SIZE } from './WiredTransactionLogs.constants';

/** Keeps the last full page of transaction logs, which opens the logs window. It runs also when a theme replaces the window. */
export const WiredTransactionLogsJobs: FC<{}> = () => {
    useMessageEvent<WiredTransactionLogListEvent>(WiredTransactionLogListEvent, (event) => {
        const page = event.getParser();
        if (page?.amount !== WIRED_TRANSACTION_LOGS_PAGE_SIZE) return;

        useWiredTransactionLogsStore.getState().setData({ listType: page.listType, listId: page.listId, totalLogs: page.totalLogs, page: page.page, logs: [...page.logs] });
    });

    return null;
};
