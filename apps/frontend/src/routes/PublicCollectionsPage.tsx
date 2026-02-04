import { Container, Pagination, Stack, styled, Tab, Tabs } from '@mui/material';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useLoaderData, useNavigate } from 'react-router-dom';

import { TagFilterSelection } from '../components/TagFilterSelection';
import CollectionCard from '../components/cards/CollectionCard';
import { useSearchParamState } from '../hooks/useSearchParamState';
import { replaceRouteParams, ROUTE_SEGEMENTS } from '../router';
import { CollectionsLoaderData, CollectionsLoaderParams } from '../router/loader/collections/collections';

export function PublicCollectionsPage() {
  const { collections, navlinkPrefix } = useLoaderData() as Awaited<CollectionsLoaderData>;
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params, setParam] = useSearchParamState<CollectionsLoaderParams>();

  const tabs = useMemo<
    {
      label: string;
      value: string;
    }[]
  >(
    () => [
      {
        label: t('sorting.mostViewed'),
        value: 'most-viewed',
      },
      {
        label: t('sorting.newest'),
        value: 'newest',
      },
      {
        label: t('sorting.mostPopular'),
        value: 'most-popular',
      },
    ],
    [t],
  );

  const selectedTabIndex = useMemo(() => {
    switch (params.orderBy) {
      case 'seenCount':
        return 0;
      case 'createdAt':
        return 1;
      case 'upvotes':
        return 2;
      default:
        return 0;
    }
  }, [params]);

  const CustomTab = styled(Tab)`
    white-space: nowrap;
  `;

  return (
    <Stack gap="40px" alignItems="center">
      <Container
        maxWidth="lg"
        sx={{ display: 'flex', flexDirection: 'column', gap: '40px', alignItems: 'center', marginTop: theme => theme.spacing(2) }}>
        <Container maxWidth="lg" sx={{ display: 'flex', flexDirection: 'row', gap: '20px', alignItems: 'center' }}>
          <Tabs value={selectedTabIndex} indicatorColor="primary" textColor="primary" variant="fullWidth" sx={{ flex: 1 }}>
            {tabs.map((tab, index) => (
              <CustomTab
                key={tab.label + index}
                label={tab.label}
                onClick={() => {
                  switch (tab.value) {
                    case 'most-viewed':
                      setParam('orderBy', 'seenCount');
                      setParam('order', 'DESC');
                      break;
                    case 'newest':
                      setParam('orderBy', 'createdAt');
                      setParam('order', 'DESC');
                      break;
                    case 'most-popular':
                      setParam('orderBy', 'upvotes');
                      setParam('order', 'DESC');
                      break;
                  }
                }}
              />
            ))}
          </Tabs>
          <Stack sx={{ flex: 1 }}>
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
          </Stack>
        </Container>
        <Stack gap="24px" direction="row" flexWrap="wrap" justifyContent="center">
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
              onCardClick={() => {
                console.log('card click');
                navigate(
                  replaceRouteParams(`${navlinkPrefix}${ROUTE_SEGEMENTS.COLLECTION}`, {
                    collectionId: collection.id,
                  }),
                );
              }}
              onDownloadClick={() => console.log('download click')}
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
