import { Container, Pagination, Stack, Tab, Tabs } from '@mui/material';
import { useMemo } from 'react';
import { useLoaderData, useNavigate, useParams } from 'react-router-dom';

import PostCard from '../components/cards/PostCard';
import { useSearchParamState } from '../hooks/useSearchParamState';
import { replaceRouteParams, ROUTE_SEGEMENTS } from '../router';
import { PostsLoaderData, PostsLoaderParams } from '../router/loader/posts/posts';
import { GetPostsSortBy } from '../services/api/posts';

export function PublicPostsPage() {
  const { posts } = useLoaderData() as Awaited<PostsLoaderData>;
  const navigate = useNavigate();
  const [params, setParam] = useSearchParamState<PostsLoaderParams>();
  const { collectionId } = useParams();

  const tabs = useMemo<
    {
      label: string;
      value: GetPostsSortBy;
    }[]
  >(
    () => [
      {
        label: 'Meist gesehen',
        value: 'most-viewed',
      },
      {
        label: 'Neueste',
        value: 'newest',
      },
      {
        label: 'Beliebteste',
        value: 'most-popular',
      },
    ],
    [],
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

  return (
    <Stack gap="40px" alignItems="center">
      <Container maxWidth="lg" sx={{ display: 'flex', flexDirection: 'column', gap: '40px', alignItems: 'center' }}>
        <Tabs
          value={selectedTabIndex}
          indicatorColor="primary"
          textColor="primary"
          sx={{
            display: {
              xs: 'none',
              md: 'flex',
            },
            width: '658px',
          }}
          variant="fullWidth">
          {tabs.map((tab, index) => (
            <Tab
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
        <Stack
          gap="24px"
          direction="row"
          flexWrap="wrap"
          justifyContent={{
            xs: 'center',
            md: 'start',
          }}>
          {posts.data.map((post, index) => (
            <PostCard
              key={post.title + index}
              collectionId={collectionId as string}
              postId={post.id}
              title={post.title}
              subheader={post.subheader}
              image={post.image}
              tags={post.tags}
              status={post.status}
              downloadable={post.downloadable}
              seenCount={post.seenCount}
              onCardClick={() => {
                console.log('card click');
                navigate(
                  replaceRouteParams(`${ROUTE_SEGEMENTS.POST}`, {
                    postId: post.id,
                  }),
                );
              }}
              onDownloadClick={() => console.log('download click')}
            />
          ))}
        </Stack>
        <Pagination
          count={posts.meta.pageCount}
          page={posts.meta.page}
          onChange={(_, v) => {
            setParam('page', v.toString());
          }}
        />
      </Container>
    </Stack>
  );
}
