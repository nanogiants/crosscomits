import DownloadIcon from '@mui/icons-material/Download';
import ShareOutlinedIcon from '@mui/icons-material/ShareOutlined';
import { IconButton } from '@mui/material';
import { useMemo, useState } from 'react';

import { replaceRouteParams, ROUTE_SEGEMENTS } from '../../router';
import { Tag } from '../../services/api/posts';
import { ShareDialog } from '../ShareDialog';
import { TagList } from '../TagList';

import CardBase from './CardBase';

export interface PostCardProps extends React.PropsWithChildren {
  onCardClick: () => void;
  onDownloadClick?: () => void;
  onShareClick?: () => void;
  mediatorId?: string;
  collectionId: string;
  postId: string;
  title: string;
  subheader: string;
  image: string;
  tags: Tag[];
  downloadable: boolean;
  seenCount: number;
  status: 'draft' | 'pending_moderation' | 'published' | 'rejected';
}

export default function PostCard(props: PostCardProps) {
  const [showSharedialog, setShowSharedialog] = useState<boolean>(false);

  const shareDialogLinkPath = useMemo(() => {
    if (props.mediatorId) {
      return replaceRouteParams(
        `${window.location.origin}${ROUTE_SEGEMENTS.MEDIATOR}${ROUTE_SEGEMENTS.COLLECTION}${ROUTE_SEGEMENTS.POST}`,
        {
          mediatorId: props.mediatorId,
          collectionId: props.collectionId,
          postId: props.collectionId,
        },
      );
    }
    return replaceRouteParams(`${window.location.origin}${ROUTE_SEGEMENTS.POST}`, {
      postId: props.collectionId,
    });
  }, [props.collectionId, props.mediatorId]);

  return (
    <>
      <CardBase
        onClick={props.onCardClick}
        title={props.title}
        subheader={props.subheader}
        image={props.image}
        disabled={props.status !== 'published'}
        cardActionsRight={
          <>
            {props.downloadable && (
              <IconButton aria-label="Herunterladen" onClick={props.onDownloadClick}>
                <DownloadIcon />
              </IconButton>
            )}
            <IconButton aria-label="Teilen" onClick={() => [setShowSharedialog(true), props.onShareClick?.()]}>
              <ShareOutlinedIcon color="secondary" />
            </IconButton>
          </>
        }
        cardTags={<TagList tags={props.tags} />}
      />

      {showSharedialog && (
        <ShareDialog
          subject="Beitrag"
          articleForSubject="den"
          link={shareDialogLinkPath}
          onAbort={() => setShowSharedialog(false)}
          onCopyLink={() => setShowSharedialog(false)}
        />
      )}
    </>
  );
}
