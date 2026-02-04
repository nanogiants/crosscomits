import AddIcon from '@mui/icons-material/Add';
import { Button, Pagination, Stack, Typography } from '@mui/material';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLoaderData, useNavigate, useRevalidator } from 'react-router-dom';

import { DashboardAppbarbase } from '../components/DashboardAppbarBase';
import { SortingTabs, calculateSelectedTabIndex, getSortingParamsFromTabValue, SortingValue } from '../components/SortingTabs';
import { Backbutton } from '../components/buttons/Backbutton';
import OwnCollectionCard from '../components/cards/OwnCollectionCard';
import { CollectionsGuideline } from '../components/guidelines/CollectionsGuideline';
import { DeleteModal } from '../components/modals/DeleteModal';
import { useGuideline } from '../hooks/useGuideline';
import { useSearchParamState } from '../hooks/useSearchParamState';
import { replaceRouteParams, ROUTE_SEGEMENTS } from '../router';
import { DashboardCollectionsLoaderData, DashboardCollectionsLoaderParams } from '../router/loader/dashboard/collections/collections';
import { apiService } from '../services/api';

export function DashboardCollectionsPage() {
  const { collections } = useLoaderData() as Awaited<DashboardCollectionsLoaderData>;
  const { t } = useTranslation();
  const [params, setParam] = useSearchParamState<DashboardCollectionsLoaderParams>();
  const { showGuideline, hideGuideline } = useGuideline('collections');

  const revalidator = useRevalidator();
  const navigate = useNavigate();

  const [collectionIdToDelete, setCollectionIdToDelete] = useState<string | null>(null);

  const selectedTabIndex = useMemo(() => {
    return calculateSelectedTabIndex(params.order, params.orderBy);
  }, [params]);

  const handleTabChange = (tabValue: SortingValue) => {
    const { orderBy, order } = getSortingParamsFromTabValue(tabValue);
    setParam('orderBy', orderBy);
    setParam('order', order);
  };

  const onDeleteClick = async (id: string) => {
    setCollectionIdToDelete(id);
  };

  const onDeleteCollection = async () => {
    if (collectionIdToDelete) {
      await apiService.collection.deleteById(collectionIdToDelete);
      setCollectionIdToDelete(null);
      revalidator.revalidate();
    }
  };

  return (
    <Stack>
      <DashboardAppbarbase>
        <Backbutton href={`${ROUTE_SEGEMENTS.DASHBOARD}`}></Backbutton>
      </DashboardAppbarbase>
      <Stack gap="16px" marginTop="23px" height="100%" paddingLeft="32px">
        {showGuideline && <CollectionsGuideline onClose={hideGuideline} />}
        <Stack direction="row" justifyContent="space-between" paddingRight="16px">
          <Typography variant="h5">{t('dashboard.yourCollections')}</Typography>
          <Stack direction="row" alignItems="center" gap="16px">
            <SortingTabs selectedTabIndex={selectedTabIndex} onTabChange={handleTabChange} />
            <Button
              href={`${ROUTE_SEGEMENTS.DASHBOARD}${ROUTE_SEGEMENTS.COLLECTIONS}/new`}
              variant="contained"
              color="primary"
              startIcon={<AddIcon />}>
              {t('dashboard.newCollection')}
            </Button>
          </Stack>
        </Stack>
        <Stack width="100%" height="100%">
          <Stack direction="row" gap="24px" flexWrap="wrap">
            {collections.data.map((collection, index) => (
              <OwnCollectionCard
                key={collection.title + index}
                title={collection.title}
                subheader={collection.subheader}
                image={collection.image}
                published={collection.publishedAt !== null}
                onCardClick={() => {
                  navigate(
                    replaceRouteParams(`${ROUTE_SEGEMENTS.DASHBOARD}${ROUTE_SEGEMENTS.COLLECTION}/edit`, {
                      collectionId: collection.id,
                    }),
                  );
                }}
                onDownloadClick={() => console.log('click download')}
                onDeleteClick={() => onDeleteClick(collection.id)}
              />
            ))}
          </Stack>
        </Stack>
        <Pagination
          count={collections.meta.pageCount}
          page={collections.meta.page}
          onChange={(_, v) => {
            setParam('page', v.toString());
          }}
        />
      </Stack>
      <DeleteModal
        open={collectionIdToDelete !== null}
        onClose={() => setCollectionIdToDelete(null)}
        title="Sammlung löschen?"
        body="Die Aktion kann nicht rückgängig gemacht werden. Die Beiträge bleiben erhalten."
        onConfirm={() => {
          onDeleteCollection();
        }}></DeleteModal>
    </Stack>
  );
}
