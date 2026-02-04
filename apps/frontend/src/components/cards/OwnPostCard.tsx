import AddIcon from '@mui/icons-material/Add';
import DownloadOutlinedIcon from '@mui/icons-material/DownloadOutlined';
import { Button, IconButton } from '@mui/material';
import { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';

import { Tag } from '../../services/api/posts';
import { TagList } from '../TagList';

import CardBase from './CardBase';

export interface OwnPostCardProps extends React.PropsWithChildren {
  onCardClick?: () => void;
  onDownloadClick?: () => void;
  onAddClick?: () => void;
  onDeleteClick?: () => void;
  title: string;
  subheader: string;
  image: string;
  tags: Tag[];
  badge?: string;
  style?: CSSProperties;
  status: 'draft' | 'pending_moderation' | 'published' | 'rejected';
}

export default function OwnPostCard(props: OwnPostCardProps) {
  const { t } = useTranslation();

  return (
    <CardBase
      onClick={props.onCardClick}
      title={props.title}
      subheader={props.subheader}
      image={props.image}
      disabled={props.status !== 'published'}
      style={props.style}
      cardActionsRight={
        <>
          {props.onDownloadClick && (
            <IconButton onClick={props.onDownloadClick} aria-label={t('common.download')}>
              <DownloadOutlinedIcon color="primary" />
            </IconButton>
          )}
          {props.onAddClick && (
            <IconButton onClick={props.onAddClick} aria-label={t('common.add')}>
              <AddIcon color="primary" />
            </IconButton>
          )}

          {props.onDeleteClick && (
            <Button onClick={props.onDeleteClick} variant="text" color="primary">
              {t('common.delete')}
            </Button>
          )}
        </>
      }
      cardTags={<TagList tags={props.tags} />}
      badge={props.badge}
    />
  );
}
