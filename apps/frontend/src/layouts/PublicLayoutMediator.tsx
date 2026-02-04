import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ShareOutlinedIcon from '@mui/icons-material/ShareOutlined';
import { Avatar, Button, Link, Stack, Tab, Tabs, Typography } from '@mui/material';
import React, { ReactNode, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useLoaderData, useLocation, useNavigate } from 'react-router-dom';

import { ShareDialog } from '../components/ShareDialog';
import { ROUTE_SEGEMENTS } from '../router';
import { PublicWithMediatorLayoutLoaderData } from '../router/loader/layout/publicWithMediator';
import { getInitials } from '../utils/mediators';

import { PublicMainLayout } from './PublicMainLayout';

type Props = {
  searchBar: ReactNode;
};
export function PublicLayoutMediator({ searchBar, ...props }: Props): JSX.Element {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();

  const { mediator } = useLoaderData() as Awaited<PublicWithMediatorLayoutLoaderData>;

  const [showShareDialog, setShowShareDialog] = React.useState(false);

  const mediatorBarTabs = useMemo<
    {
      label: string;
      value: 'collections' | 'comments' | 'profile';
    }[]
  >(
    () => [
      {
        label: t('mediators.collections'),
        value: 'collections',
      },
      // {
      //   label: 'Kommentare',
      //   value: 'comments',
      // },
      {
        label: t('mediators.profile'),
        value: 'profile',
      },
    ],
    [],
  );

  const selectedTabIndexBasedOnPath = useMemo(() => {
    const path = location.pathname;
    const index = mediatorBarTabs.findIndex(tab => path.includes(tab.value));
    return index === -1 ? 0 : index;
  }, [mediatorBarTabs, location.pathname]);

  return (
    <PublicMainLayout
      searchBar={searchBar}
      header={
        <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={2} marginTop="24px">
          <Button
            LinkComponent={Link}
            onClick={() => {
              if (window.history?.length && window.history.length > 1) {
                navigate(-1);
              } else {
                navigate('/', { replace: true });
              }
            }}
            variant="text"
            color="primary"
            startIcon={<ArrowBackIcon />}>
            {t('common.back')}
          </Button>
          <Stack direction="column" gap="32px" flex={1}>
            <Stack direction="row" gap="24px">
              <Avatar src={mediator.img ?? undefined} alt={'test'} sx={{ width: '96px', height: '96px' }}>
                {getInitials(`${mediator.firstname} ${mediator.lastname}`)}
              </Avatar>
              <div>
                <Typography variant="h6" sx={{ height: { xs: '100%', md: 'unset' }, alignContent: 'center' }}>
                  {`${mediator.firstname} ${mediator.lastname}`}
                </Typography>
                <Typography variant="body1" color={theme => theme.palette.text.secondary} sx={{ display: { xs: 'none', md: 'block' } }}>
                  {mediator.description}
                </Typography>
              </div>
            </Stack>
            <Tabs value={selectedTabIndexBasedOnPath}>
              {mediatorBarTabs.map((tab, index) => (
                <Tab
                  key={tab.label + index}
                  label={tab.label}
                  onClick={() => {
                    navigate(`${ROUTE_SEGEMENTS.MEDIATORS}/${mediator.id}/${tab.value}`);
                  }}
                />
              ))}
            </Tabs>
          </Stack>
          <Button variant="text" color="primary" startIcon={<ShareOutlinedIcon />} onClick={() => setShowShareDialog(true)}>
            Teilen
          </Button>
          {showShareDialog && (
            <ShareDialog
              subject="Profil"
              link={`${window.location.origin}/mediators/${mediator.id}/profile`}
              onAbort={() => setShowShareDialog(false)}
              onCopyLink={() => setShowShareDialog(false)}
            />
          )}
        </Stack>
      }></PublicMainLayout>
  );
}
