import { LookButton, type PluginApi } from '@volt/plugin-api';
import styles from './preview-section.module.css';

interface PreviewSectionProps {
  readonly hotel: PluginApi;
  readonly onPreview: () => void;
}

export const PreviewSection = (props: PreviewSectionProps) => (
  <div class={styles['preview']}>
    {props.hotel.text('setup.preview_text')}
    <LookButton look="plain" onPress={props.onPreview}>
      {props.hotel.text('setup.preview')}
    </LookButton>
  </div>
);
