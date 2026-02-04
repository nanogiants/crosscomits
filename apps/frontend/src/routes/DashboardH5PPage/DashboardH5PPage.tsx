import AddIcon from '@mui/icons-material/Add';
import { Button, Pagination, Stack, Typography } from '@mui/material';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLoaderData, useNavigate, useRevalidator } from 'react-router-dom';

import { DashboardAppbarbase } from '../../components/DashboardAppbarBase';
import { Toast, ToastHandle } from '../../components/Toast';
import { Backbutton } from '../../components/buttons/Backbutton';
import CardBase from '../../components/cards/CardBase';
import { DeleteModal } from '../../components/modals/DeleteModal';
import { usePagination } from '../../hooks/usePagination';
import { replaceRouteParams, ROUTE_SEGEMENTS } from '../../router';
import { DashboardH5PLoaderData } from '../../router/loader/dashboard/h5p/all';
import { apiService } from '../../services/api';

export function DashboardH5PPage() {
  const { t } = useTranslation();
  const { contents } = useLoaderData() as Awaited<DashboardH5PLoaderData>;

  const revalidator = useRevalidator();
  const navigate = useNavigate();
  const toastRef = useRef<ToastHandle>(null);

  const [idToDelete, setIdToDelete] = useState<string | null>(null);

  const deleteH5PContent = async () => {
    try {
      if (!idToDelete) {
        return;
      }
      await apiService.h5p.deleteContent(idToDelete);
      toastRef.current?.showNotification(t('dashboard.h5p.deleteSuccess'), 'success');
      revalidator.revalidate();
    } catch (error) {
      toastRef.current?.showNotification(t('dashboard.h5p.deleteError'), 'error');
    } finally {
      setIdToDelete(null);
    }
  };

  const {
    setCurrentPage: setCurrentPageContents,
    visibleItems: visibleItemsContents,
    currentPage: currentPageContents,
    pagesCount: pagesCountContents,
  } = usePagination({
    items: contents,
    pageSize: 6,
  });

  return (
    <Stack>
      <DashboardAppbarbase>
        <Backbutton href={`${ROUTE_SEGEMENTS.DASHBOARD}`}></Backbutton>
      </DashboardAppbarbase>
      <Stack gap="16px" height="100%" padding="32px">
        <Stack direction="row" justifyContent="space-between" paddingRight="16px">
          <Typography variant="h5">{t('dashboard.h5p.ownContributions')}</Typography>

          <Button
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            onClick={() => {
              navigate(
                replaceRouteParams(`${ROUTE_SEGEMENTS.DASHBOARD}${ROUTE_SEGEMENTS.H5P}`, {
                  contentId: 'new',
                }),
              );
            }}>
            {t('dashboard.h5p.createNew')}
          </Button>
        </Stack>
        <Stack width="100%" height="100%" gap={'16px'}>
          <Stack flexDirection={'row'} gap="24px" flexWrap="wrap">
            {visibleItemsContents.map((content, index) => (
              <CardBase
                onClick={() => {
                  navigate(
                    replaceRouteParams(`${ROUTE_SEGEMENTS.DASHBOARD}${ROUTE_SEGEMENTS.H5P}`, {
                      contentId: content.contentId,
                    }),
                  );
                }}
                title={content.title}
                subheader={t('dashboard.h5p.contentId', { contentId: content.contentId })}
                key={index}
                cardActionsLeft={
                  <Button color="info" href={`h5p/download/${content.contentId}`}>
                    {t('common.download')}
                  </Button>
                }
                cardActionsRight={
                  <Button
                    color="error"
                    onClick={() => {
                      setIdToDelete(content.contentId);
                    }}>
                    {t('common.delete')}
                  </Button>
                }>
                <Typography variant="body2" color="text.secondary">
                  {content.mainLibrary}
                </Typography>
              </CardBase>
            ))}
          </Stack>
          <Pagination
            count={pagesCountContents}
            page={currentPageContents}
            onChange={(_, p) => {
              setCurrentPageContents(p);
            }}></Pagination>
        </Stack>
      </Stack>
      <DeleteModal
        title={t('dashboard.h5p.deleteTitle')}
        body={t('dashboard.h5p.deleteBody')}
        open={idToDelete !== null}
        onClose={() => {
          setIdToDelete(null);
        }}
        onConfirm={deleteH5PContent}></DeleteModal>
      <Toast ref={toastRef}></Toast>
    </Stack>
  );
}
