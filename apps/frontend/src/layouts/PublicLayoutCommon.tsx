import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import BallotIcon from '@mui/icons-material/BallotOutlined';
import CoPresentIcon from '@mui/icons-material/CoPresentOutlined';
import { Button, Link, Stack } from '@mui/material';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { useRequiredUserRole } from '../hooks/useRequiredUserRole';
import { ROUTE_SEGEMENTS } from '../router';
import { useUserStore } from '../store/user';

import { PublicMainLayout } from './PublicMainLayout';

type Props = {
  searchBar: ReactNode;
};
export function PublicLayoutCommon({ searchBar, ...props }: Props): JSX.Element {
  const user = useUserStore(state => state.user);
  const navigate = useNavigate();
  const checkRole = useRequiredUserRole();
  const { t } = useTranslation();

  const pages = {
    title: '',
    items: [
      {
        title: t('navigation.mediators'),
        icon: CoPresentIcon,
        link: ROUTE_SEGEMENTS.MEDIATORS,
      },
      {
        title: t('navigation.collections'),
        icon: BallotIcon,
        link: ROUTE_SEGEMENTS.COLLECTIONS,
      },
    ],
  };
  console.log(user);
  if (checkRole(['mediator'])) {
    pages.items.push({
      title: t('navigation.dashboard'),
      icon: BallotIcon,
      link: ROUTE_SEGEMENTS.DASHBOARD,
    });
  }

  return (
    <PublicMainLayout
      searchBar={searchBar}
      header={
        <Stack direction="row" marginTop="24px" marginBottom="4px">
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
        </Stack>
      }></PublicMainLayout>
  );
}
