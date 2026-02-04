import { Box, Button, Chip, Container, Stack, Typography } from '@mui/material';
import { format } from 'date-fns';
import { useMemo, useRef } from 'react';
import { useLoaderData, useRevalidator } from 'react-router-dom';

import { DashboardAppbarbase } from '../components/DashboardAppbarBase';
import { Toast, ToastHandle } from '../components/Toast';
import { Backbutton } from '../components/buttons/Backbutton';
import { PostContentArticles } from '../components/posts/PostContentArticle/PostContentArticles';
import { PostContentH5P } from '../components/posts/PostContentH5P/PostContentH5P';
import { PostContentHymn } from '../components/posts/PostContentHymn/PostContentHymn';
import { usePostModeration } from '../hooks/usePostModeration';
import { ROUTE_SEGEMENTS } from '../router';
import { ModerationPostLoaderData } from '../router/loader/dashboard/moderation/post';
import { ArticleContent, H5PContent, HymnContent } from '../services/api/posts';

export function DashboardModerationPostPage() {
  const { post } = useLoaderData() as Awaited<ModerationPostLoaderData>;
  const revalidator = useRevalidator();

  const toastRef = useRef<ToastHandle>(null);

  const { handleApprove, handleReject } = usePostModeration(toastRef, revalidator);

  const renderContents = useMemo(() => {
    switch (post.type) {
      case 'article':
        return <PostContentArticles contents={post.content.filter(c => c.value !== null) as ArticleContent[]} />;
      case 'hymn':
        return <PostContentHymn contents={post.content.filter(c => c.value !== null) as HymnContent[]} />;
      case 'h5p':
        return <PostContentH5P contents={post.content.filter(c => c.value !== null) as H5PContent[]} />;
    }
  }, [post]);

  return (
    <Stack>
      <DashboardAppbarbase>
        <Backbutton href={`${ROUTE_SEGEMENTS.DASHBOARD}${ROUTE_SEGEMENTS.MODERATION}`}></Backbutton>
        <Stack direction="row" alignItems={'center'} gap={'16px'}>
          {post.status === 'published' ? (
            <Button variant="text" color="success" disabled size="small" sx={{ color: theme => theme.palette.success.main }}>
              Beitrag veröffentlicht am {format(post.publishedAt, 'dd.MM.yyyy')}
            </Button>
          ) : post.status === 'rejected' ? (
            <Button variant="text" color="error" disabled size="small" sx={{ color: theme => theme.palette.error.main }}>
              Abgelehnt
            </Button>
          ) : post.status === 'draft' ? (
            <Button variant="text" color="error" disabled size="small" sx={{ color: theme => theme.palette.error.main }}>
              In Bearbeitung
            </Button>
          ) : (
            <>
              <Button
                variant="contained"
                color="primary"
                onClick={() => handleApprove(post.id)}
                disabled={post.status !== 'pending_moderation'}>
                Freigeben
              </Button>
              <Button
                variant="outlined"
                color="secondary"
                onClick={() => handleReject(post.id)}
                disabled={post.status !== 'pending_moderation'}>
                Ablehnen
              </Button>
            </>
          )}
        </Stack>
      </DashboardAppbarbase>
      <Stack gap="16px" height="100%" padding="32px">
        <img src={post.image} alt="" style={{ width: '100%', maxHeight: '240px', objectFit: 'cover' }} />
        <Stack
          gap={{
            xs: '24px',
            md: '40px',
          }}
          alignItems="center"
          marginBottom="50px">
          <Container
            maxWidth="lg"
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: '40px',
              paddingLeft: {
                xs: '0px',
                sm: '0px',
                md: '24px',
              },
              paddingRight: {
                xs: '0px',
                sm: '0px',
                md: '24px',
              },
            }}>
            <Box
              sx={{
                paddingLeft: {
                  xs: '16px',
                  sm: '24px',
                  md: '0px',
                },
                paddingRight: {
                  xs: '16px',
                  sm: '24px',
                  md: '0px',
                },
              }}>
              <Stack
                flexDirection={{
                  xs: 'column',
                  md: 'row',
                }}
                justifyContent="space-between"
                marginTop="32px">
                <Typography variant="h4">{post.title}</Typography>
              </Stack>
              <Typography marginTop="12px" variant="body1">
                {post.subheader}
              </Typography>

              <Stack marginTop="24px" direction="row" gap="8px">
                {post.tags.map((tag, index) => (
                  <Chip key={tag.name + index} label={tag.name} color="primary" />
                ))}
              </Stack>
            </Box>
          </Container>
          {renderContents}
        </Stack>
      </Stack>

      <Toast ref={toastRef}></Toast>
    </Stack>
  );
}
