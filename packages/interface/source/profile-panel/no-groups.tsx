import type { GroupControls } from '../group-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './no-groups.module.css';

interface NoGroupsProps {
  readonly isOwnProfile: boolean;
  readonly locateImage: GroupControls['locateImage'];
  readonly onBrowse: () => void;
}

export const NoGroups = (props: NoGroupsProps) => {
  loadPanelArt('plain-buttons');
  const readText = useWindowTexts();
  return (
    <div class={styles['empty']}>
      <span class={styles['title']}>
        {readText(props.isOwnProfile ? 'extendedprofile.nogroups.me' : 'extendedprofile.nogroups.user')}
      </span>
      <img src={props.locateImage('guilds/ext_profile_grouppic.png')} alt="" />
      <span>{readText('extendedprofile.nogroups.info')}</span>
      <button class={styles['browse']} type="button" onClick={() => props.onBrowse()}>
        <img src={props.locateImage('guilds/group_base_icon.png')} alt="" />
        {readText('extendedprofile.nogroups.viewgroups')}
      </button>
    </div>
  );
};
