import { FC, useState } from 'react';
import { LocalizeText, WiredUiCutsceneWindow } from '../../../api';
import inputRemoveDisabledIcon from '../../../assets/images/wired-ui/input-remove-disabled.png';
import inputRemoveIcon from '../../../assets/images/wired-ui/input-remove.png';
import { NativeText } from '../../../common/native-text/NativeText';
import { WiredUiSectionTitle, WiredUiSoftText } from './WiredUiEditorText';

const MAX_OPTIONS = 20;
const SURFACE = 0xe9e9e1;

/** An identifier allows `[a-z0-9_]` only: other characters are refused, a space becomes `_` and letters become lower case while typing. */
const normalizeIdentifier = (value: string) =>
    value
        .replace(/[^a-zA-Z_0-9 ]/g, '')
        .split(' ')
        .join('_')
        .toLowerCase()
        .slice(0, 40);

interface CutsceneEditorProps {
    window: WiredUiCutsceneWindow;
    width: number;
    onChange: (window: WiredUiCutsceneWindow) => void;
}

/** CutsceneWiredUIEditorPreset: the window identifier, the title and 1 to 20 option rows with Add option. */
export const WiredUiCutsceneEditor: FC<CutsceneEditorProps> = ({ window, width, onChange }) => {
    // Row keys stay with their row when a row above is removed.
    const [rowKeys, setRowKeys] = useState(() => window.options.map((_, index) => index));
    const [nextKey, setNextKey] = useState(window.options.length);
    const options = window.options;

    const setOption = (index: number, change: Partial<{ id: string; text: string }>) =>
        onChange({ ...window, options: options.map((option, optionIndex) => (optionIndex === index ? { ...option, ...change } : option)) });

    const addOption = () => {
        if (options.length >= MAX_OPTIONS) return;

        onChange({ ...window, options: [...options, { id: '', text: '' }] });
        setRowKeys([...rowKeys, nextKey]);
        setNextKey(nextKey + 1);
    };

    const removeOption = (index: number) => {
        if (options.length <= 1) return;

        onChange({ ...window, options: options.filter((_, optionIndex) => optionIndex !== index) });
        setRowKeys(rowKeys.filter((_, keyIndex) => keyIndex !== index));
    };

    return (
        <div className="volt-wui-cutscene-editor">
            <span className="volt-wui-cutscene-editor-line">
                <WiredUiSectionTitle text={LocalizeText('wired.ui.cutscene.identifier')} />
            </span>
            <input
                aria-label={LocalizeText('wired.ui.cutscene.identifier')}
                className="volt-wui-text-input"
                maxLength={40}
                placeholder="question1"
                type="text"
                value={window.windowId}
                onChange={(event) => onChange({ ...window, windowId: normalizeIdentifier(event.target.value) })}
            />
            <span className="volt-wui-cutscene-editor-line">
                <WiredUiSoftText text={LocalizeText('wired.ui.cutscene.identifier.description')} width={width} />
            </span>
            <span className="volt-wui-cutscene-editor-spacer" />
            <span className="volt-wui-cutscene-editor-line">
                <WiredUiSectionTitle text={LocalizeText('wired.ui.title')} />
            </span>
            <input
                aria-label={LocalizeText('wired.ui.title')}
                className="volt-wui-text-input"
                maxLength={80}
                placeholder={LocalizeText('wired.ui.cutscene.default_title')}
                type="text"
                value={window.title}
                onChange={(event) => onChange({ ...window, title: event.target.value })}
            />
            <span className="volt-wui-cutscene-editor-spacer" />
            <span className="volt-wui-cutscene-editor-line">
                <WiredUiSectionTitle text={LocalizeText('wired.ui.cutscene.options')} />
            </span>
            {options.map((option, index) => (
                <div key={rowKeys[index]} className="volt-wui-cutscene-editor-row">
                    <span className="volt-wui-cutscene-editor-number">
                        <WiredUiSectionTitle text={String(index + 1)} />
                    </span>
                    <input
                        aria-label={LocalizeText('wired.ui.cutscene.option_text')}
                        className="volt-wui-text-input volt-wui-cutscene-editor-text"
                        maxLength={120}
                        placeholder={LocalizeText('wired.ui.cutscene.option_text')}
                        type="text"
                        value={option.text}
                        onChange={(event) => setOption(index, { text: event.target.value })}
                    />
                    <NativeText nativeResolution transparent background={SURFACE} text={LocalizeText('wired.ui.cutscene.option_id')} textStyle="u_regular" />
                    <input
                        aria-label={LocalizeText('wired.ui.cutscene.option_id')}
                        className="volt-wui-text-input volt-wui-cutscene-editor-id"
                        maxLength={40}
                        placeholder={String(index + 1)}
                        type="text"
                        value={option.id}
                        onChange={(event) => setOption(index, { id: normalizeIdentifier(event.target.value) })}
                    />
                    <button
                        aria-label={LocalizeText('wired.ui.cutscene.remove_option')}
                        className="volt-wui-remove-option"
                        disabled={options.length <= 1}
                        title={LocalizeText('wired.ui.cutscene.remove_option')}
                        type="button"
                        onClick={() => removeOption(index)}
                    >
                        <img alt="" draggable={false} src={options.length <= 1 ? inputRemoveDisabledIcon : inputRemoveIcon} />
                    </button>
                </div>
            ))}
            {options.length < MAX_OPTIONS && (
                <button className="volt-wui-button volt-wui-editor-button" type="button" onClick={addOption}>
                    <NativeText transparent background={0xe6e6e6} text={LocalizeText('wired.ui.cutscene.add_option')} textStyle="button_shiny_regular" />
                </button>
            )}
        </div>
    );
};
