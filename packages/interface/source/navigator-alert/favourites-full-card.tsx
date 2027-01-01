import { useWindowTexts } from '../window-texts.tsx';
import { NavigatorAlert } from './navigator-alert.tsx';

export const FavouritesFullCard = (props: { readonly onClose: () => void }) => {
  const readText = useWindowTexts();
  return (
    <NavigatorAlert
      title={readText('navigator.favouritesfull.title')}
      text={readText('navigator.favouritesfull.body')}
      onClose={props.onClose}
    />
  );
};
