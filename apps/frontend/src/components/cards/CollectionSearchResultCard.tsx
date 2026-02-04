import { Button, Card, CardHeader, CardMedia, Container, Paper, useMediaQuery, useTheme } from '@mui/material';

import { CollectionResponseDto } from '../../services/api/collections';

export interface CollectionSearchResultCardProps extends React.PropsWithChildren {
  onCardButtonClick: () => void;
  collection: CollectionResponseDto;
}

export const CollectionSearchResultCard = ({ collection, onCardButtonClick }: CollectionSearchResultCardProps) => {
  const theme = useTheme();
  const isMdOrLarger = useMediaQuery(theme.breakpoints.up('md'));
  const handleCardClick = () => {
    // dont do anything if breakpoint is md or larger because the button is visible and should be clicked
    if (isMdOrLarger) {
      return;
    }
    onCardButtonClick();
  };
  return (
    <Card
      onClick={handleCardClick}
      sx={{
        cursor: {
          xs: 'pointer',
          md: 'default',
        },
      }}>
      <Paper variant="elevation" elevation={1} square={false} sx={{ display: 'flex', p: theme => theme.spacing(3) }}>
        <CardMedia component="img" sx={{ width: '108px', height: 'auto', maxHeight: '142px' }} image={collection.image} />
        <Container disableGutters={true}>
          <Container sx={{ display: 'flex' }}>
            <CardHeader
              title={collection.title}
              subheader={collection.subheader}
              sx={{
                padding: '0',
                flex: '1',
                textAlign: 'left',
                '& .MuiCardHeader-content': {
                  overflow: 'hidden',
                },
              }}
              titleTypographyProps={{
                variant: 'h6',
              }}
              subheaderTypographyProps={{
                maxHeight: '72px',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            />
            <Button
              size="large"
              color="primary"
              variant="outlined"
              onClick={onCardButtonClick}
              sx={{
                marginTop: '24px',
                height: '40px',
                display: {
                  xs: 'none',
                  md: 'block',
                },
              }}>
              Sammlung ansehen
            </Button>
          </Container>
        </Container>
      </Paper>
    </Card>
  );
};
