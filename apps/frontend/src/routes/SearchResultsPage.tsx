import FilterAltIcon from '@mui/icons-material/FilterAltOutlined';
import { Container, Divider, IconButton, Paper, Stack, Typography } from '@mui/material';
import { useLoaderData, useNavigate } from 'react-router-dom';

import { MediatorListItem } from '../components/MediatorListItem';
import { SearchBar } from '../components/SearchBar';
import { CollectionSearchResultCard } from '../components/cards/CollectionSearchResultCard';
import { replaceRouteParams, ROUTE_SEGEMENTS } from '../router';
import { SearchLoaderData } from '../router/loader/search/search';

export function SearchResultsPage() {
  const results = useLoaderData() as Awaited<SearchLoaderData>;
  const search = new URLSearchParams(window.location.search).get('q');
  const navigate = useNavigate();

  const resultCount = results?.collections.data.length + results?.mediators.data.length || 0;

  return (
    <Stack gap="40px" alignItems="center" marginBottom={'128px'}>
      <Container
        maxWidth="lg"
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          marginTop: {
            xs: '40px',
            md: '136px',
          },
        }}>
        <SearchBar />
      </Container>
      {search && <Typography variant="h6">Suche nach: "{search}"</Typography>}
      <Container
        maxWidth="lg"
        sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: '16px' }}>
        <Typography variant="subtitle1" sx={{ color: theme => theme.palette.text.disabled }}>
          {resultCount === 1 && `${resultCount} Ergebnis`}
          {resultCount !== 1 && `${resultCount} Ergebnisse`}
        </Typography>
        <IconButton size="medium">
          <FilterAltIcon />
        </IconButton>
      </Container>
      {results?.mediators.data.length > 0 && (
        <Container maxWidth="lg" sx={{ display: 'flex', flexDirection: 'column', gap: '40px' }}>
          <Typography variant="h6">Sicherheitsmittler*innen</Typography>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {results?.mediators.data.map((mediator, i) => (
              <Paper variant="elevation" elevation={1} square={false} key={mediator.id} sx={{ py: theme => theme.spacing(3) }}>
                <MediatorListItem mediator={mediator} />
                {i < results.mediators.data.length - 1 && <Divider sx={{ marginBlock: '16px' }} />}
              </Paper>
            ))}
          </ul>
        </Container>
      )}
      {results?.collections.data.length > 0 && (
        <Container maxWidth="lg" sx={{ display: 'flex', flexDirection: 'column', gap: '40px' }}>
          <Typography variant="h6">Sammlungen</Typography>
          {results?.collections.data.map(collection => (
            <CollectionSearchResultCard
              key={collection.id}
              collection={collection}
              onCardButtonClick={() =>
                navigate(
                  replaceRouteParams(`${ROUTE_SEGEMENTS.COLLECTION}`, {
                    collectionId: collection.id,
                  }),
                )
              }
            />
          ))}
        </Container>
      )}
    </Stack>
  );
}
