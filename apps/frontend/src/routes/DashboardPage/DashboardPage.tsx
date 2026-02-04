import AddIcon from '@mui/icons-material/Add';
import { Badge, Button, CardMedia, Stack, styled, Tab, Tabs, Typography } from '@mui/material';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useLoaderData, useNavigate } from 'react-router-dom';

import BlueLockImage from '../../assets/blue-lock.webp';
import DashboardEmpty from '../../assets/dashboard-empty.svg';
import GreenCheckImage from '../../assets/green-check.svg';
import ThreeSheetsImage from '../../assets/three-sheets.svg';
import WomanWithPencilSmallImage from '../../assets/woman-with-pencil-small.svg';
import HorizontalList from '../../components/HorizontalList';
import { ForwardButton } from '../../components/buttons/ForwardButton';
import OwnCollectionCard from '../../components/cards/OwnCollectionCard';
import OwnPostCard from '../../components/cards/OwnPostCard';
import { useSearchParamState } from '../../hooks/useSearchParamState';
import { replaceRouteParams, ROUTE_SEGEMENTS } from '../../router';
import { DashboardLoaderData, DashboardLoaderParams } from '../../router/loader/dashboard/dashboard';

import { DashboardAppbar } from './DashboardAppbar';

export function DashboardPage() {
  const { collections, posts } = useLoaderData() as Awaited<DashboardLoaderData>;
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params, setParam] = useSearchParamState<DashboardLoaderParams>();

  const postSortingTabs = useMemo<
    {
      label: string;
      value: string;
    }[]
  >(
    () => [
      {
        label: t('sorting.newest'),
        value: 'newest',
      },
      {
        label: t('sorting.oldest'),
        value: 'oldest',
      },
      {
        label: t('sorting.mostPopular'),
        value: 'favourites',
      },
    ],
    [t],
  );

  const collectionSortingTabs = useMemo<
    {
      label: string;
      value: string;
    }[]
  >(
    () => [
      {
        label: t('sorting.newest'),
        value: 'newest',
      },
      {
        label: t('sorting.oldest'),
        value: 'oldest',
      },
      {
        label: t('sorting.mostPopular'),
        value: 'favourites',
      },
    ],
    [t],
  );

  const selectedPostTabIndex = useMemo(() => {
    if (params.postsOrder === 'ASC' && params.postsOrderBy === 'createdAt') {
      return 1; // oldest
    } else if (params.postsOrderBy === 'upvotes' || params.postsOrderBy === 'seenCount') {
      return 2; // favourites
    }
    return 0; // newest (default)
  }, [params]);

  const selectedCollectionTabIndex = useMemo(() => {
    if (params.collectionsOrder === 'ASC' && params.collectionsOrderBy === 'createdAt') {
      return 1; // oldest
    } else if (params.collectionsOrderBy === 'upvotes' || params.collectionsOrderBy === 'seenCount') {
      return 2; // favourites
    }
    return 0; // newest (default)
  }, [params]);

  const CustomTab = styled(Tab)`
    white-space: nowrap;
    min-width: auto;
    padding: 6px 12px;
    font-size: 0.875rem;
  `;
  return (
    <Stack>
      <DashboardAppbar />
      <CardMedia component="img" image={BlueLockImage} height={240} />
      <Stack sx={{ height: '100%' }} padding="32px" gap="24px">
        <Stack direction="row" flexWrap="nowrap" gap="24px">
          <StyledClickableBox>
            <Stack direction="row" gap="12px">
              <img src={ThreeSheetsImage} alt="" />
              <Typography variant="h6">{t('dashboard.unpublishedCollections')}</Typography>
            </Stack>
          </StyledClickableBox>
          <StyledClickableBox>
            <Stack direction="row" gap="12px">
              <img src={WomanWithPencilSmallImage} alt="" />
              <Typography variant="h6">{t('dashboard.unpublishedPosts')}</Typography>
            </Stack>
          </StyledClickableBox>
          <StyledClickableBox>
            <Stack direction="row" gap="12px">
              <img src={GreenCheckImage} alt="" />
              <Typography variant="h6">{t('dashboard.postsToReview')}</Typography>
            </Stack>
          </StyledClickableBox>
        </Stack>

        <Stack position="relative" gap="16px" height="100%">
          <Stack direction="row" justifyContent="space-between" alignItems="center" paddingRight="16px">
            <Typography variant="h5">{t('dashboard.yourCollections')}</Typography>
            <Stack direction="row" alignItems="center" gap="16px">
              <Tabs
                value={selectedCollectionTabIndex}
                indicatorColor="primary"
                textColor="primary"
                variant="standard"
                sx={{ minHeight: 'auto' }}>
                {collectionSortingTabs.map((tab, index) => (
                  <CustomTab
                    key={tab.label + index}
                    label={tab.label}
                    onClick={() => {
                      switch (tab.value) {
                        case 'newest':
                          setParam('collectionsOrderBy', 'createdAt');
                          setParam('collectionsOrder', 'DESC');
                          break;
                        case 'oldest':
                          setParam('collectionsOrderBy', 'createdAt');
                          setParam('collectionsOrder', 'ASC');
                          break;
                        case 'favourites':
                          setParam('collectionsOrderBy', 'upvotes');
                          setParam('collectionsOrder', 'DESC');
                          break;
                      }
                    }}
                  />
                ))}
              </Tabs>
              <Button
                href={`${ROUTE_SEGEMENTS.DASHBOARD}${ROUTE_SEGEMENTS.COLLECTIONS}/new`}
                variant="contained"
                color="primary"
                startIcon={<AddIcon />}>
                {t('dashboard.newCollection')}
              </Button>
            </Stack>
          </Stack>
          <HorizontalList
            items={collections.data}
            renderItem={item => (
              <OwnCollectionCard
                title={item.title}
                subheader={item.subheader}
                image={item.image}
                published={item.publishedAt !== null}
                onCardClick={() => {
                  navigate(
                    replaceRouteParams(`${ROUTE_SEGEMENTS.DASHBOARD}${ROUTE_SEGEMENTS.COLLECTION}/edit`, {
                      collectionId: item.id,
                    }),
                  );
                }}
                onDownloadClick={() => console.log('click download')}
                onDeleteClick={() => console.log('click delete')}></OwnCollectionCard>
            )}
          />

          <ForwardButton
            href={`${ROUTE_SEGEMENTS.DASHBOARD}${ROUTE_SEGEMENTS.COLLECTIONS}`}
            label={t('dashboard.showMoreCollections')}></ForwardButton>
        </Stack>
        <Stack position="relative" gap="16px" height="100%">
          <Stack direction="row" justifyContent="space-between" alignItems="center" paddingRight="16px">
            <Typography variant="h5">{t('dashboard.yourPosts')}</Typography>
            <Stack direction="row" alignItems="center" gap="16px">
              <Tabs value={selectedPostTabIndex} indicatorColor="primary" textColor="primary" variant="standard" sx={{ minHeight: 'auto' }}>
                {postSortingTabs.map((tab, index) => (
                  <CustomTab
                    key={tab.label + index}
                    label={tab.label}
                    onClick={() => {
                      switch (tab.value) {
                        case 'newest':
                          setParam('postsOrderBy', 'createdAt');
                          setParam('postsOrder', 'DESC');
                          break;
                        case 'oldest':
                          setParam('postsOrderBy', 'createdAt');
                          setParam('postsOrder', 'ASC');
                          break;
                        case 'favourites':
                          setParam('postsOrderBy', 'upvotes');
                          setParam('postsOrder', 'DESC');
                          break;
                      }
                    }}
                  />
                ))}
              </Tabs>
              <Button
                href={`${ROUTE_SEGEMENTS.DASHBOARD}${ROUTE_SEGEMENTS.POSTS}/new`}
                variant="contained"
                color="primary"
                startIcon={<AddIcon />}>
                {t('dashboard.newPost')}
              </Button>
            </Stack>
          </Stack>
          <HorizontalList
            items={posts.data}
            renderItem={item => (
              <OwnPostCard
                onCardClick={() => {
                  console.log('click card');
                }}
                title={item.title}
                subheader={item.subheader}
                image={item.image}
                tags={item.tags}
                status={item.status}></OwnPostCard>
            )}
          />
          <ForwardButton href={`${ROUTE_SEGEMENTS.DASHBOARD}${ROUTE_SEGEMENTS.POSTS}`} label={t('dashboard.showMorePosts')}></ForwardButton>
        </Stack>

        {collections.data.length <= 0 && <EmptyStateBox />}
      </Stack>
    </Stack>
  );
}

const StyledClickableBox = (props: React.PropsWithChildren) => (
  <Stack
    alignItems="center"
    justifyContent="center"
    flexShrink={0}
    sx={{
      position: 'relative',
      cursor: 'pointer',
      width: '325px',
      height: '135px',
      paddingLeft: '14px',
      borderRadius: '4px',
      backgroundColor: '#FFF',
      boxShadow: '0px 1px 3px 0px rgba(0, 0, 0, 0.12), 0px 1px 1px 0px rgba(0, 0, 0, 0.14), 0px 2px 1px -1px rgba(0, 0, 0, 0.20)',
    }}>
    {props.children}
    <Badge
      badgeContent={1}
      color="primary"
      sx={{
        position: 'absolute',
        top: '16px',
        right: '16px',
      }}
    />
  </Stack>
);

const EmptyStateBox = () => {
  const { t } = useTranslation();

  return (
    <Stack alignItems="center" justifyContent="center" gap="16px" width="100%" height="100%">
      <img src={DashboardEmpty} alt="" />
      <Typography variant="h5">{t('dashboard.createPostsCollections')}</Typography>
      <Stack direction="row" gap="16px">
        <Button variant="contained" color="primary" startIcon={<AddIcon />}>
          {t('dashboard.newCollection')}
        </Button>
        <Button variant="outlined" color="primary" startIcon={<AddIcon />}>
          {t('dashboard.newPost')}
        </Button>
      </Stack>
    </Stack>
  );
};
