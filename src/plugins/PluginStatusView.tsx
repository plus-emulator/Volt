import { FC, useState } from 'react';
import { localizeWithFallback } from '../api';
import { Button, ClassicScrollAreaView, Text, VoltCardContentView, VoltCardHeaderView, VoltCardView } from '../common';
import { isSafeMode } from './loading';
import { describeServerLink, describeState, describeThemeSource, formatStatusReport, PluginStatusEntry, usePluginStatus } from './pluginStatus';

const STATE_VARIANTS = { running: 'success', loading: 'gray', safe: 'gray', waiting: 'gray' } as const;
const LINK_VARIANTS = { ready: 'success', 'no-list': 'danger', mismatch: 'danger' } as const;

const copyText = async (text: string) => {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch {
        const field = document.createElement('textarea');

        field.value = text;
        document.body.appendChild(field);
        field.select();

        const isCopied = document.execCommand('copy');

        field.remove();

        return isCopied;
    }
};

const EntryView: FC<{ kind: string; entry: PluginStatusEntry }> = ({ kind, entry }) => (
    <div className="flex flex-col gap-1 border-b border-[#c8c8c8] pb-1" data-volt-status={`${kind}:${entry.id}`}>
        <div className="flex justify-between gap-2">
            <Text bold>{`${kind} ${entry.id}${entry.version ? ` ${entry.version}` : ''}`}</Text>
            <Text bold variant={STATE_VARIANTS[entry.state as keyof typeof STATE_VARIANTS] ?? 'danger'}>
                {describeState(entry.state)}
            </Text>
        </div>
        {(entry.loadMs !== undefined || !!entry.sizeBytes) && (
            <Text small variant="gray">
                {[entry.loadMs !== undefined && `${Math.round(entry.loadMs)} ms`, !!entry.sizeBytes && `${(entry.sizeBytes / 1024).toFixed(1)} KB`].filter(Boolean).join(', ')}
            </Text>
        )}
        {entry.source && (
            <Text small variant="gray">
                {describeThemeSource(entry.source)}
            </Text>
        )}
        {entry.server && (
            <Text small variant={LINK_VARIANTS[entry.server.link as keyof typeof LINK_VARIANTS] ?? 'gray'}>
                {`${describeServerLink(entry.server)}, ${entry.messagesIn ?? 0} messages in, ${entry.messagesOut ?? 0} out`}
            </Text>
        )}
        {entry.values?.map((value) => (
            <Text key={value.name} small variant="gray">{`${value.name} (${value.default}): ${value.description}`}</Text>
        ))}
        {entry.problems.map((problem) => (
            <Text key={problem.id} small variant={problem.isError ? 'danger' : 'gray'}>
                {`${new Date(problem.time).toLocaleTimeString()} ${problem.kind}: ${problem.message}`}
            </Text>
        ))}
    </div>
);

/** The plugin status window for staff: the theme and each plugin with its version, state and last errors. */
export const PluginStatusView: FC<{ onClose: () => void }> = ({ onClose }) => {
    const { plugins, theme } = usePluginStatus();
    const [copied, setCopied] = useState<boolean | null>(null);
    const ids = Object.keys(plugins).sort();

    return (
        <VoltCardView className="volt-plugin-window" uniqueKey="volt-plugin-status" frameStyle={3} isResizable={false} style={{ width: 380 }}>
            <VoltCardHeaderView headerText={localizeWithFallback('plugins.status.title', 'Plugin status')} onCloseClick={onClose} />
            <VoltCardContentView gap={2}>
                {isSafeMode() && <Text bold>{localizeWithFallback('plugins.status.safe', 'Volt started without plugins and with the standard look.')}</Text>}
                <ClassicScrollAreaView style={{ maxHeight: 360 }}>
                    <div className="flex flex-col gap-2">
                        {theme && <EntryView kind="theme" entry={theme} />}
                        {ids.map((id) => (
                            <EntryView key={id} kind="plugin" entry={plugins[id]} />
                        ))}
                        {!theme && !ids.length && <Text>{localizeWithFallback('plugins.status.none', 'This hotel has no theme and no plugins.')}</Text>}
                    </div>
                </ClassicScrollAreaView>
                <div className="flex items-center justify-between gap-2">
                    <Text small variant="gray">
                        {copied === null ? '' : copied ? localizeWithFallback('plugins.status.copied', 'The report is copied.') : localizeWithFallback('plugins.status.copy_failed', 'The report could not be copied.')}
                    </Text>
                    <Button onClick={() => copyText(formatStatusReport()).then(setCopied)}>{localizeWithFallback('plugins.status.copy', 'Copy report')}</Button>
                </div>
            </VoltCardContentView>
        </VoltCardView>
    );
};
