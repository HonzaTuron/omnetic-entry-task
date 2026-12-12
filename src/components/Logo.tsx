import {useTranslation} from 'react-i18next';
import logo from '../assets/logo-full.svg';

export function Logo({height = 28}: {height?: number}) {
  const {t} = useTranslation();
  return <img src={logo} alt={t('common.logo')} height={height} style={{display: 'block'}} />;
}
