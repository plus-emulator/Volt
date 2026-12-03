import { defineTheme, VoltPart } from 'volt-plugin-sdk';
import { SunsetPurse } from './SunsetPurse';
import { SunsetToolbar } from './SunsetToolbar';
import './style.css';

export default defineTheme({
    activate(theme) {
        theme.parts.replace('core.toolbar', (props) => <SunsetToolbar {...props} links={theme.links} />);
        theme.parts.replace('core.purse', () => <SunsetPurse state={theme.state} links={theme.links} />);
        // #region wrap
        theme.parts.replace('core.infostand', (props) => (
            <div className="rounded-lg border-2 border-orange-400">
                <VoltPart id="core.infostand" {...props} />
            </div>
        ));
        // #endregion wrap
    }
});
