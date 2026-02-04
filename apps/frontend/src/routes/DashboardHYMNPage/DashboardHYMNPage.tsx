import AddIcon from '@mui/icons-material/Add';
import { Button, Pagination, Stack, Typography } from '@mui/material';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { DashboardAppbarbase } from '../../components/DashboardAppbarBase';
import { Toast, ToastHandle } from '../../components/Toast';
import { Backbutton } from '../../components/buttons/Backbutton';
import CardBase from '../../components/cards/CardBase';
import { HYMN_CCM2_BASE, HYMN_SCRIPT_SRC } from '../../constants';
import { useLoadScript } from '../../hooks/useLoadScript';
import { usePagination } from '../../hooks/usePagination';
import { HymnConfig } from '../../interfaces/hymn';
import { replaceRouteParams, ROUTE_SEGEMENTS } from '../../router';
import { useUserStore } from '../../store/user';

export function DashboardHYMNPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const toastRef = useRef<ToastHandle>(null);
  const scriptLoaded = useLoadScript(HYMN_SCRIPT_SRC);
  const user = useUserStore(state => state.user);

  const [dbResults, setDbResults] = useState<HymnConfig[]>([]);
  const [loading, setLoading] = useState(true);

  const loadConfigs = useCallback(async () => {
    setLoading(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const ccm = (window as any).ccm;
    const db_result: HymnConfig[] = await ccm.get({
      url: HYMN_CCM2_BASE,
      name: 'ng_hymn_configs',
    });
    // Filter out items with type 'iframe'
    const cleanedUpResult = db_result.filter(item => {
      return item.type !== 'iframe';
    });

    setDbResults(cleanedUpResult);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!scriptLoaded) {
      return;
    }
    loadConfigs();
  }, [loadConfigs, scriptLoaded]);

  const {
    setCurrentPage: setCurrentPageOwnContents,
    visibleItems: visibleItemsOwnContents,
    currentPage: currentPageOwnContents,
    pagesCount: pagesCountOwnContents,
  } = usePagination({
    items: dbResults.filter(item => item.user === user?.id),
    pageSize: 6,
  });

  const {
    setCurrentPage: setCurrentPageOtherContents,
    visibleItems: visibleItemsOtherContents,
    currentPage: currentPageOtherContents,
    pagesCount: pagesCountOtherContents,
  } = usePagination({
    items: dbResults.filter(item => item.user !== user?.id),
    pageSize: 6,
  });

  if (loading) {
    return <div>{t('dashboard.hymn.loading')}</div>;
  }

  return (
    <Stack>
      <DashboardAppbarbase>
        <Backbutton href={`${ROUTE_SEGEMENTS.DASHBOARD}`}></Backbutton>
      </DashboardAppbarbase>
      <Stack gap="16px" height="100%" padding="32px">
        <Stack direction="row" justifyContent="space-between" paddingRight="16px">
          <Typography variant="h5">{t('dashboard.hymn.ownContributions')}</Typography>

          <Button
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            onClick={() => {
              navigate(
                replaceRouteParams(`${ROUTE_SEGEMENTS.DASHBOARD}${ROUTE_SEGEMENTS.HYMN}`, {
                  hymnKey: 'new',
                }),
              );
            }}>
            {t('dashboard.hymn.createNew')}
          </Button>
        </Stack>
        <Stack width="100%" height="100%" gap={'16px'}>
          <Stack flexDirection={'row'} gap="24px" flexWrap="wrap">
            {visibleItemsOwnContents.map((content, index) => (
              <CardBase
                onClick={() => {
                  navigate(
                    replaceRouteParams(`${ROUTE_SEGEMENTS.DASHBOARD}${ROUTE_SEGEMENTS.HYMN}`, {
                      hymnKey: content.key.join(','),
                    }),
                  );
                }}
                title={content.novel.title}
                subheader={t('dashboard.hymn.hymnKey', { key: content.key.join(',') })}
                key={index}>
                <Typography variant="body2" color="text.secondary">
                  {content.novel.description}
                </Typography>
              </CardBase>
            ))}
          </Stack>
          <Pagination
            count={pagesCountOwnContents}
            page={currentPageOwnContents}
            onChange={(_, p) => {
              setCurrentPageOwnContents(p);
            }}></Pagination>
        </Stack>
        <Typography variant="h5">{t('dashboard.hymn.otherContributions')}</Typography>
        <Stack width="100%" height="100%" gap={'16px'}>
          <Stack flexDirection={'row'} gap="24px" flexWrap="wrap">
            {visibleItemsOtherContents.map((content, index) => (
              <CardBase
                onClick={() => {
                  navigate(
                    replaceRouteParams(`${ROUTE_SEGEMENTS.DASHBOARD}${ROUTE_SEGEMENTS.HYMN}`, {
                      hymnKey: content.key.join(','),
                    }),
                  );
                }}
                title={content.novel.title}
                subheader={t('dashboard.hymn.hymnKey', { key: content.key.join(',') })}
                key={index}>
                <Typography variant="body2" color="text.secondary">
                  {content.novel.description}
                </Typography>
              </CardBase>
            ))}
          </Stack>
          <Pagination
            count={pagesCountOtherContents}
            page={currentPageOtherContents}
            onChange={(_, p) => {
              setCurrentPageOtherContents(p);
            }}></Pagination>
        </Stack>
      </Stack>

      <Toast ref={toastRef}></Toast>
    </Stack>
  );
}
