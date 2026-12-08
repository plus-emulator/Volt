import { FC } from 'react';
import { localizeWithFallback } from '../../api';
import { pickGlass } from '../../plugins/themeChoice';

const levelOf = (glass: number) => (glass < 34 ? 'clear' : glass > 66 ? 'frosted' : 'standard');

export const GlassClaritySetting: FC<{ glass: number }> = ({ glass }) => {
    const title = localizeWithFallback('volt.theme.glass', 'Glass clarity');
    const level = levelOf(glass);
    const labels = [
        { level: 'clear', text: localizeWithFallback('volt.theme.glass.clear', 'Clear') },
        { level: 'standard', text: localizeWithFallback('volt.theme.glass.standard', 'Standard') },
        { level: 'frosted', text: localizeWithFallback('volt.theme.glass.frosted', 'Frosted') }
    ];

    return (
        <>
            <div className="us-text us-label">{title}</div>
            <div className="us-glass">
                <div className="us-glass__row">
                    <svg aria-hidden="true" className="us-glass__icon" viewBox="0 0 12 12">
                        <path d="M6 1.2C4.6 3.2 3 5 3 7.1a3 3 0 0 0 6 0C9 5 7.4 3.2 6 1.2Z" fill="currentColor" />
                    </svg>
                    <input
                        aria-label={title}
                        aria-valuetext={labels.find((label) => label.level === level)?.text}
                        className="us-glass__range"
                        max={100}
                        min={0}
                        step={5}
                        type="range"
                        value={glass}
                        onChange={(event) => pickGlass(Number(event.target.value))}
                    />
                    <svg aria-hidden="true" className="us-glass__icon" viewBox="0 0 12 12">
                        <path
                            d="M6 1v10M1.7 3.5l8.6 5M1.7 8.5l8.6-5M4.6 1.8 6 3l1.4-1.2M4.6 10.2 6 9l1.4 1.2"
                            fill="none"
                            stroke="currentColor"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="1.1"
                        />
                    </svg>
                </div>
                <div className="us-glass__labels">
                    {labels.map((label) => (
                        <span key={label.level} className={label.level === level ? 'us-glass__label us-glass__label--active' : 'us-glass__label'}>
                            {label.text}
                        </span>
                    ))}
                </div>
            </div>
        </>
    );
};
