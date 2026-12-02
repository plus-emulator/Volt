import { ProgressBar, Text } from 'volt-plugin-sdk';
import type { PluginStore, VoltPluginApi } from 'volt-plugin-sdk';
import { isCurrentSeason, type PassState, type Season, tierProgress } from './pass';

/** The small bar under the purse: the level and the progress to the next tier. A click opens the window. */
export const PurseBar = ({ volt, season: seasonStore, pass }: { volt: VoltPluginApi; season: PluginStore<Season | null>; pass: PluginStore<PassState | null> }) => {
    const season = seasonStore.use();
    const state = pass.use();

    if (!isCurrentSeason(season, state)) return null;

    const progress = tierProgress(season, state.xp);

    return (
        <button type="button" className="battlepass-purse" title={volt.text('battlepass.title')} onClick={() => volt.windows.open('battlepass.main')}>
            <img src={volt.asset('img/star.png')} alt="" />
            <Text small bold>
                {volt.text('battlepass.purse', { level: state.level })}
            </Text>
            <span className="battlepass-purse__bar">
                <ProgressBar value={progress.value} max={progress.max} />
            </span>
        </button>
    );
};
