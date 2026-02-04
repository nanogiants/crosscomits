import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import PreviewIcon from '@mui/icons-material/Preview';
import { Button } from '@mui/material';
import { PropsWithChildren } from 'react';
import { useTranslation } from 'react-i18next';

import { Tag } from '../../services/api/posts';

import HorizontalCardBase from './HorizontalCardBase';

export interface AddPostToCollectionCardProps extends PropsWithChildren {
  onAdd: () => void;
  onPreview: () => void;
  title: string;
  subheader: string;
  image: string;
  tags: Tag[];
  disabled?: boolean;
}

export default function AddPostToCollectionCard(props: AddPostToCollectionCardProps) {
  const { t } = useTranslation();

  return (
    <HorizontalCardBase
      title={props.title}
      subheader={props.subheader}
      image={props.image}
      tags={props.tags}
      disabled={props.disabled}
      cardActions={
        <>
          <Button disabled={props.disabled} variant="outlined" color="primary" startIcon={<PreviewIcon />} onClick={props.onPreview}>
            {t('dashboard.preview')}
          </Button>
          <Button disabled={props.disabled} variant="contained" color="primary" endIcon={<ArrowForwardIcon />} onClick={props.onAdd}>
            {t('common.add')}
          </Button>
        </>
      }></HorizontalCardBase>
  );
}
