import { ThemePicker } from 'volt-plugin-sdk';
import { CreateLinkEvent, DispatchMainEvent, LocalizeText, useUserSettingsStore, VoltCardContentView, VoltCardHeaderView, VoltCardView } from 'volt-plugin-sdk/volt';

type Volume = 'volumeSystem' | 'volumeFurni' | 'volumeTrax';

const VOLUMES: [Volume, string][] = [
    ['volumeSystem', 'widget.memenu.settings.volume.ui'],
    ['volumeFurni', 'widget.memenu.settings.volume.furni'],
    ['volumeTrax', 'widget.memenu.settings.volume.trax']
];

/**
 * The sound settings of the lagoon theme, and the theme pick, because this window takes the place of all settings windows of Volt. Volt keeps the settings from the login and opens this window with the link
 * `user-settings/show/audio`; when it closes, Volt sends the volumes to the hotel.
 */
export const LagoonSettings = () => {
    const isOpen = useUserSettingsStore((state) => state.open.audio);
    const settings = useUserSettingsStore((state) => state.settings);

    if (!isOpen || !settings) return null;

    const change = (volume: Volume, value: number) => {
        const next = settings.clone();

        next[volume] = value;
        useUserSettingsStore.getState().setSettings(next);
        DispatchMainEvent(next);
    };

    return (
        <VoltCardView uniqueKey="lagoon-settings" className="lagoon-settings" isResizable={false}>
            <VoltCardHeaderView headerText="Lagoon sound" onCloseClick={() => CreateLinkEvent('user-settings/hide/audio')} />
            <VoltCardContentView gap={2}>
                {VOLUMES.map(([volume, key]) => (
                    <label key={volume} className="lagoon-settings__row">
                        <span>{LocalizeText(key)}</span>
                        <input type="range" min={0} max={100} value={settings[volume]} data-lagoon={volume} onChange={(event) => change(volume, Number(event.target.value))} />
                        <span>{Math.round(settings[volume])}</span>
                    </label>
                ))}
                <div className="lagoon-settings__theme" data-lagoon="theme">
                    <span>Theme</span>
                    <ThemePicker />
                </div>
            </VoltCardContentView>
        </VoltCardView>
    );
};
