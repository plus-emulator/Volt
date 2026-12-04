import { ComponentType } from 'react';
import type { PluginHandle, PluginWired, WiredEditorProps } from '../../packages/plugin-sdk';
import { isComponent } from './loading';
import { PluginInstance } from './pluginRuntime';
import { useWiredEditors } from './wiredEditors';

const INERT_HANDLE: PluginHandle = { remove: () => {} };

/** `volt.wired` of one plugin. `record` keeps an undo step that runs when the plugin removes the editor or stops. */
export const createWiredApi = (plugin: PluginInstance, record: (undo: () => void) => () => void): PluginWired => ({
    registerEditor: (name: string, component: ComponentType<WiredEditorProps>): PluginHandle => {
        if (typeof name !== 'string' || !name.startsWith(`${plugin.id}.`)) throw new Error(`The editor name "${name}" must start with "${plugin.id}."`);
        if (!isComponent(component)) throw new TypeError('wired.registerEditor() needs a component');

        if (plugin.stopped) return INERT_HANDLE;

        if (useWiredEditors.getState().editors[name]) {
            console.warn(`[plugins] ${plugin.id}: the Wired editor ${name} already exists`);
            return INERT_HANDLE;
        }

        useWiredEditors.setState((state) => ({ editors: { ...state.editors, [name]: { plugin, component } } }));

        return {
            remove: record(() =>
                useWiredEditors.setState((state) => {
                    const { [name]: removed, ...rest } = state.editors;

                    return { editors: rest };
                })
            )
        };
    }
});
