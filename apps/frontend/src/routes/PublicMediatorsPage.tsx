import FilterAltIcon from '@mui/icons-material/FilterAltOutlined';
import { Divider, IconButton, styled, Typography } from '@mui/material';
import { Fragment } from 'react';
import { useTranslation } from 'react-i18next';
import { useLoaderData } from 'react-router-dom';

import { MediatorListItem } from '../components/MediatorListItem';
import type { MediatorsLoaderData } from '../router/loader/mediators/mediators';

export function PublicMediatorsPage(): JSX.Element {
  const { mediators } = useLoaderData() as MediatorsLoaderData;
  const { t } = useTranslation();

  /* TODO: Empty list not handled */
  return (
    <MediatorsBox>
      <FilterBox>
        <Typography variant="subtitle1" color={theme => theme.palette.text.secondary}>
          {mediators.data.length === 1 && t('mediators.singleResult')}
          {mediators.data.length !== 1 && t('mediators.multipleResults', { count: mediators.data.length })}
        </Typography>
        <IconButton aria-label={t('mediators.openFilter')} size="medium" disabled>
          <FilterAltIcon />
        </IconButton>
      </FilterBox>
      <MediatorsList>
        {mediators.data.map((m, i) => (
          <Fragment key={m.id}>
            <MediatorListItem mediator={m} />
            {i < mediators.data.length - 1 && <Divider sx={{ marginBlock: '16px' }} />}
          </Fragment>
        ))}
      </MediatorsList>
    </MediatorsBox>
  );
}

const MediatorsBox = styled('div')(({ theme }) => ({
  maxWidth: '1152px',
  marginInline: 'auto',
  marginTop: theme.spacing(2),
}));

const FilterBox = styled('div')(({ theme }) => ({
  width: '100%',
  marginBlock: theme.spacing(3),
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-end',
  columnGap: theme.spacing(2),
}));

const MediatorsList = styled('ul')(({ theme }) => ({
  listStyle: 'none',
  [theme.breakpoints.down('md')]: {
    paddingInline: theme.spacing(2),
  },
}));
