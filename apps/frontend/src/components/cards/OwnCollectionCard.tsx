import DownloadOutlinedIcon from '@mui/icons-material/DownloadOutlined';
import { Button, IconButton } from '@mui/material';
import { useTranslation } from 'react-i18next';

import CardBase from './CardBase';

export interface OwnCollectionCardProps extends React.PropsWithChildren {
  onCardClick: () => void;
  onDownloadClick: () => void;
  onDeleteClick: () => void;
  title: string;
  subheader: string;
  image: string;
  published: boolean;
}

export default function OwnCollectionCard(props: OwnCollectionCardProps) {
  const { t } = useTranslation();

  return (
    <CardBase
      onClick={props.onCardClick}
      title={props.title}
      subheader={props.subheader}
      image={props.image}
      disabled={!props.published}
      cardActionsRight={
        <>
          <IconButton onClick={props.onDownloadClick} aria-label={t('common.download')}>
            <DownloadOutlinedIcon color="primary" />
          </IconButton>
          {props.onDeleteClick && (
            <Button onClick={props.onDeleteClick} variant="text" color="primary">
              {t('common.delete')}
            </Button>
          )}
        </>
      }></CardBase>
  );
}
