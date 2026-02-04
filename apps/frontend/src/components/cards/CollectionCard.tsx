import DownloadIcon from '@mui/icons-material/Download';
import ShareOutlinedIcon from '@mui/icons-material/ShareOutlined';
import { IconButton } from '@mui/material';
import { useMemo, useState } from 'react';

import { replaceRouteParams, ROUTE_SEGEMENTS } from '../../router';
import { ShareDialog } from '../ShareDialog';

import CardBase from './CardBase';

export interface CollectionCardProps extends React.PropsWithChildren {
  onCardClick: () => void;
  onDownloadClick?: () => void;
  onShareClick?: () => void;
  collectionId: string;
  title: string;
  subheader: string;
  image: string;
  published: boolean;
  downloadable: boolean;
  seenCount: number;
  mediatorId?: string;
}

export default function CollectionCard(props: CollectionCardProps) {
  const [showSharedialog, setShowSharedialog] = useState<boolean>(false);
  const shareDialogLinkPath = useMemo(() => {
    if (props.mediatorId) {
      return replaceRouteParams(`${window.location.origin}${ROUTE_SEGEMENTS.MEDIATOR}${ROUTE_SEGEMENTS.COLLECTION}`, {
        mediatorId: props.mediatorId,
        collectionId: props.collectionId,
      });
    }
    return replaceRouteParams(`${window.location.origin}${ROUTE_SEGEMENTS.COLLECTION}`, {
      collectionId: props.collectionId,
    });
  }, [props.collectionId, props.mediatorId]);

  return (
    <>
      <CardBase
        onClick={props.onCardClick}
        title={props.title}
        subheader={props.subheader}
        image={props.image}
        disabled={!props.published}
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
        }></CardBase>

      {showSharedialog && (
        <ShareDialog
          subject="Sammlung"
          articleForSubject="die"
          link={shareDialogLinkPath}
          onAbort={() => setShowSharedialog(false)}
          onCopyLink={() => setShowSharedialog(false)}
        />
      )}
    </>
  );
}
