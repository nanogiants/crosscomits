import { Card, CardActions, CardHeader, CardMedia, Stack } from '@mui/material';
import { PropsWithChildren, ReactElement } from 'react';

import { Tag } from '../../services/api/posts';
import { TagList } from '../TagList';

export interface HorizontalCardBaseProps extends PropsWithChildren {
  onClick?: () => void;
  title: string;
  subheader: string;
  image: string;
  tags: Tag[];
  disabled?: boolean;
  cardActions?: ReactElement;
}

export default function HorizontalCardBase(props: HorizontalCardBaseProps) {
  return (
    <Card
      onClick={props.onClick}
      sx={{
        display: 'flex',
        position: 'relative',
      }}>
      <CardMedia
        component="img"
        sx={{
          height: '168px',
          width: '108px',
          flexShrink: 0,
        }}
        image={props.image}
      />
      <Stack
        sx={{
          justifyContent: 'space-between',
          flex: 1,
        }}>
        <CardHeader
          title={props.title}
          subheader={props.subheader}
          sx={{
            textAlign: 'left',
            '& .MuiCardHeader-content': {
              overflow: 'hidden',
            },
            '& .MuiCardHeader-root': {
              padding: 0,
            },
          }}
          titleTypographyProps={{
            variant: 'h5',
          }}
          subheaderTypographyProps={{
            maxHeight: '48px',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        />
        <Stack sx={{ paddingLeft: 2 }}>{props.tags.length ? <TagList tags={props.tags} /> : undefined}</Stack>
        <CardActions disableSpacing sx={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
          {props.cardActions}
        </CardActions>
      </Stack>
    </Card>
  );
}
