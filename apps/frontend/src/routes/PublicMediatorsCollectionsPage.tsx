import FilterListOutlinedIcon from '@mui/icons-material/FilterListOutlined';
import FolderSpecialOutlinedIcon from '@mui/icons-material/FolderSpecialOutlined';
import { Container, Pagination, Stack, Typography } from '@mui/material';
import { useLoaderData, useNavigate, useParams } from 'react-router-dom';

import { TagFilterSelection } from '../components/TagFilterSelection';
import CollectionCard from '../components/cards/CollectionCard';
import { useSearchParamState } from '../hooks/useSearchParamState';
import { replaceRouteParams, ROUTE_SEGEMENTS } from '../router';
import { CollectionsLoaderData, CollectionsLoaderParams } from '../router/loader/collections/collections';

export function PublicMediatorsCollectionsPage() {
  const { collections, navlinkPrefix } = useLoaderData() as Awaited<CollectionsLoaderData>;
  const navigate = useNavigate();
  const [params, setParam] = useSearchParamState<CollectionsLoaderParams>();

  const { mediatorId } = useParams();

  return (
    <Stack gap="40px" alignItems="center">
      <Container maxWidth="lg" sx={{ display: 'flex', flexDirection: 'column', gap: '16px', alignItems: 'center' }}>
        <Container
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginTop: '23px',
            padding: '0 8px 0 2px !important',
          }}>
          <div>
            <FolderSpecialOutlinedIcon color="action" />
            <Typography variant="overline" fontSize="12px" paddingLeft="12px" color={theme => theme.palette.text.secondary}>
              SAMMLUNGEN
            </Typography>
          </div>
          <FilterListOutlinedIcon />
        </Container>
        <Container>
          <TagFilterSelection
            onChange={tagNames => {
              if (tagNames.length > 0) {
                const tagNamesString = tagNames.join(',');
                setParam('tags', tagNamesString);
                return;
              }
              setParam('tags', null);
            }}
            selectedTagNames={params.tags ? params.tags.split(',') : []}
          />
        </Container>
        <Stack gap="24px" direction="row" flexWrap="wrap">
          {collections.data.map((collection, index) => (
            <CollectionCard
              key={collection.title + index}
              collectionId={collection.id}
              title={collection.title}
              subheader={collection.subheader}
              image={collection.image}
              published={collection.publishedAt !== null}
              downloadable={collection.downloadable}
              seenCount={collection.seenCount}
              mediatorId={mediatorId}
              onCardClick={() => {
                navigate(
                  replaceRouteParams(`${navlinkPrefix}${ROUTE_SEGEMENTS.COLLECTION}`, {
                    collectionId: collection.id,
                  }),
                );
              }}
              onDownloadClick={() => console.log('download click')}
              onShareClick={() => console.log('share click')}
            />
          ))}
        </Stack>
        <Pagination
          count={collections.meta.pageCount}
          page={collections.meta.page}
          onChange={(_, v) => {
            setParam('page', v.toString());
          }}
        />
      </Container>
    </Stack>
  );
}
