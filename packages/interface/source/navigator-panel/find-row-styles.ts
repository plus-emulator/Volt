import rowStyles from './room-row.module.css';
import tileStyles from './room-tile.module.css';

export const findRowStyles = (hasPicture: boolean) => (hasPicture ? tileStyles : rowStyles);
