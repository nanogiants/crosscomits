import { Button, Pagination, Stack, Typography } from '@mui/material';
import { useRef } from 'react';
import { useLoaderData, useNavigate, useRevalidator } from 'react-router-dom';

import { DashboardAppbarbase } from '../../components/DashboardAppbarBase';
import { TagList } from '../../components/TagList';
import { Toast, ToastHandle } from '../../components/Toast';
import CardBase from '../../components/cards/CardBase';
import { usePostModeration } from '../../hooks/usePostModeration';
import { useSearchParamState } from '../../hooks/useSearchParamState';
import { replaceRouteParams, ROUTE_SEGEMENTS } from '../../router';
import { DashboardModerationData, DashboardModerationDataLoaderParams } from '../../router/loader/dashboard/moderation/moderation';

export function DashboardModerationPage() {
  const { moderationData } = useLoaderData() as Awaited<DashboardModerationData>;
  const [, setParam] = useSearchParamState<DashboardModerationDataLoaderParams>();

  const revalidator = useRevalidator();
  const navigate = useNavigate();

  const toastRef = useRef<ToastHandle>(null);

  const { handleApprove, handleReject } = usePostModeration(toastRef, revalidator);

  return (
    <Stack width={'100%'}>
      <DashboardAppbarbase>
        <Typography variant="h6" fontWeight={700} color="primary.main">
          Beiträge moderieren
        </Typography>
      </DashboardAppbarbase>
      <Stack padding="32px">
        <Stack
          direction="row"
          gap="24px"
          flexWrap="wrap"
          sx={{
            overflowY: 'hidden',
          }}>
          {moderationData?.data?.length === 0 && <Typography variant="body1">Keine Beiträge warten auf Freigabe.</Typography>}
          {moderationData?.data?.map(post => (
            <CardBase
              key={post.id}
              onClick={() => {
                navigate(
                  replaceRouteParams(`${ROUTE_SEGEMENTS.DASHBOARD}${ROUTE_SEGEMENTS.MODERATION_POST}`, {
                    postId: post.id,
                  }),
                );
              }}
              title={post.title}
              subheader={post.subheader}
              image={post.image}
              disabled={post.status !== 'pending_moderation'}
              cardTags={<TagList tags={post.tags} />}
              cardActionsRight={
                <Stack direction="row" spacing={1}>
                  {post.status === 'published' ? (
                    <Button variant="text" color="success" disabled size="small" sx={{ color: theme => theme.palette.success.main }}>
                      Veröffentlicht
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
              }
            />
          ))}
        </Stack>
        {moderationData.data.length ? (
          <Pagination
            count={moderationData?.meta.pageCount}
            page={moderationData?.meta.page}
            onChange={(_, v) => {
              setParam('page', v.toString());
            }}
          />
        ) : null}
        <Toast ref={toastRef}></Toast>
      </Stack>
    </Stack>
  );
}
