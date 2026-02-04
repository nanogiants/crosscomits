import { Pagination, Stack, Typography } from '@mui/material';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLoaderData, useNavigate, useRevalidator } from 'react-router-dom';

import { DashboardAppbarbase } from '../components/DashboardAppbarBase';
import { SortingTabs, calculateSelectedTabIndex, getSortingParamsFromTabValue, SortingValue } from '../components/SortingTabs';
import { Backbutton } from '../components/buttons/Backbutton';
import { NewPostButton } from '../components/buttons/NewPostButton';
import OwnPostCard from '../components/cards/OwnPostCard';
import { DeleteModal } from '../components/modals/DeleteModal';
import { useSearchParamState } from '../hooks/useSearchParamState';
import { replaceRouteParams, ROUTE_SEGEMENTS } from '../router';
import { DashboardPostsLoaderData, DashboardPostsLoaderParams } from '../router/loader/dashboard/posts/posts';
import { apiService } from '../services/api';

export function DashboardPostsPage() {
  const { posts } = useLoaderData() as Awaited<DashboardPostsLoaderData>;
  const { t } = useTranslation();
  const [params, setParam] = useSearchParamState<DashboardPostsLoaderParams>();

  const revalidator = useRevalidator();
  const navigate = useNavigate();

  const [postIdToDelete, setPostIdToDelete] = useState<string | null>(null);

  const selectedTabIndex = useMemo(() => {
    return calculateSelectedTabIndex(params.order, params.orderBy);
  }, [params]);

  const handleTabChange = (tabValue: SortingValue) => {
    const { orderBy, order } = getSortingParamsFromTabValue(tabValue);
    setParam('orderBy', orderBy);
    setParam('order', order);
  };

  const onDeleteClick = async (id: string) => {
    setPostIdToDelete(id);
  };

  const onDeletePost = async () => {
    if (postIdToDelete) {
      await apiService.post.deleteById(postIdToDelete);
      setPostIdToDelete(null);
      revalidator.revalidate();
    }
  };

  return (
    <Stack>
      <DashboardAppbarbase>
        <Backbutton href={`${ROUTE_SEGEMENTS.DASHBOARD}`}></Backbutton>
      </DashboardAppbarbase>
      <Stack gap="16px" height="100%" padding="32px">
        <Stack direction="row" justifyContent="space-between" paddingRight="16px">
          <Typography variant="h5">{t('dashboard.yourPosts')}</Typography>
          <Stack direction="row" alignItems="center" gap="16px">
            <SortingTabs selectedTabIndex={selectedTabIndex} onTabChange={handleTabChange} />
            <NewPostButton baseHref={`${ROUTE_SEGEMENTS.DASHBOARD}${ROUTE_SEGEMENTS.POSTS}/new`}></NewPostButton>
          </Stack>
        </Stack>
        <Stack width="100%" height="100%">
          <Stack
            direction="row"
            gap="24px"
            flexWrap="wrap"
            sx={{
              overflowY: 'hidden',
            }}>
            {posts.data.map((post, index) => (
              <OwnPostCard
                onCardClick={() => {
                  navigate(
                    replaceRouteParams(`${ROUTE_SEGEMENTS.DASHBOARD}${ROUTE_SEGEMENTS.POST}/edit`, {
                      postId: post.id,
                    }),
                  );
                }}
                onDownloadClick={
                  post.downloadable
                    ? () => {
                        console.log('click download');
                      }
                    : undefined
                }
                onDeleteClick={() => {
                  onDeleteClick(post.id);
                }}
                badge={post.type}
                key={post.title + index}
                title={post.title}
                subheader={post.subheader}
                image={post.image}
                tags={post.tags}
                status={post.status}></OwnPostCard>
            ))}
          </Stack>
        </Stack>
        <Pagination
          count={posts.meta.pageCount}
          page={posts.meta.page}
          onChange={(_, v) => {
            setParam('page', v.toString());
          }}
        />
      </Stack>
      <DeleteModal
        open={postIdToDelete !== null}
        onClose={() => setPostIdToDelete(null)}
        title="Beitrag löschen?"
        body="Die Aktion kann nicht rückgängig gemacht werden."
        onConfirm={() => {
          onDeletePost();
        }}></DeleteModal>
    </Stack>
  );
}
