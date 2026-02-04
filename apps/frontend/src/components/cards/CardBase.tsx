import { Box, Card, CardActionArea, CardActions, CardContent, CardHeader, CardMedia, Stack, Typography } from '@mui/material';
import { CSSProperties, PropsWithChildren, ReactElement } from 'react';

import theme from '../../theme';

export interface CardBaseProps extends PropsWithChildren {
  onClick?: () => void;
  title: string;
  subheader: string;
  image?: string;
  disabled?: boolean;
  cardActionsLeft?: ReactElement;
  cardActionsRight?: ReactElement;
  style?: CSSProperties;
  cardTags?: ReactElement;
  badge?: string;
  status?: 'draft' | 'pending_moderation' | 'published' | 'rejected';
}

export default function CardBase(props: CardBaseProps) {
  return (
    <Card
      sx={{
        width: '341px',
        flexShrink: 0,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
      }}
      style={props.style}>
      <CardActionArea
        onClick={props.onClick}
        sx={{
          display: 'flex',
          flexDirection: 'column',
          flexGrow: 1,
          justifyContent: 'flex-start',
          alignItems: 'flex-start',
          cursor: props.onClick ? 'pointer' : 'default',
        }}>
        {props.image && (
          <Box sx={{ position: 'relative', width: '100%' }}>
            <CardMedia
              component="img"
              sx={{
                height: '240px',
                pointerEvents: 'none',
              }}
              image={props.image}
            />
            {/* Title overlay on image */}
            <Box
              sx={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                background: 'linear-gradient(to top, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.4) 50%, transparent 100%)',
                padding: '48px 16px 16px 16px',
              }}>
              <Typography
                variant="h5"
                sx={{
                  color: 'white',
                  fontWeight: 600,
                  textShadow: '0 2px 4px rgba(0,0,0,0.3)',
                }}>
                {props.title}
              </Typography>
            </Box>
          </Box>
        )}

        <CardHeader
          title={props.image ? undefined : props.title}
          subheader={props.subheader}
          sx={{
            textAlign: 'left',
            '& .MuiCardHeader-content': {
              overflow: 'hidden',
            },
          }}
          titleTypographyProps={{
            variant: 'h5',
          }}
          subheaderTypographyProps={{
            maxHeight: '72px',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        />
        {props.disabled ? <Box sx={{ position: 'absolute', top: 0, left: 0, bottom: 0, right: 0, backgroundColor: '#ffffff80' }} /> : null}
        {props.children && <CardContent>{props.children}</CardContent>}
      </CardActionArea>
      {props.cardActionsRight && (
        <CardActions disableSpacing sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <Stack gap="20px">{props.cardActionsLeft}</Stack>
          <Stack gap="20px" direction="row">
            {props.cardActionsRight}
          </Stack>
        </CardActions>
      )}

      {props.cardTags && (
        <CardActions disableSpacing sx={{ display: 'flex', justifyContent: 'flex-start' }}>
          {props.cardTags}
        </CardActions>
      )}
      {props.badge && (
        <Box
          sx={{
            position: 'absolute',
            top: '8px',
            right: '8px',
            backgroundColor: theme.palette.primary.main,
            color: theme.palette.secondary.contrastText,
            padding: '4px 8px',
            borderRadius: '4px',
          }}>
          {props.badge}
        </Box>
      )}
    </Card>
  );
}
