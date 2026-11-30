import { FC, PropsWithChildren, useState } from 'react';
import { WiredSection } from './WiredSection';

/** SectionParam.COLLAPSED: an initially folded section; the chevron on the right of its header toggles it. */
export const WiredCollapsibleSection: FC<PropsWithChildren<{ title: string; defaultExpanded?: boolean }>> = ({ title, children, defaultExpanded = false }) => {
    const [expanded, setExpanded] = useState(defaultExpanded);
    return (
        <WiredSection className="volt-wired__collapsible-section" title={title} headerOptionsRight={
            <button className={`volt-wired__section-toggle ${expanded ? 'is-expanded' : ''}`} type="button" aria-label={title} aria-expanded={expanded} onClick={() => setExpanded(value => !value)} />
        }>
            {/* AIR folds the section's existing child presets; their text and validation state survive. */}
            <div hidden={!expanded} style={{ display: expanded ? 'contents' : 'none' }}>
                {children}
            </div>
        </WiredSection>
    );
};
