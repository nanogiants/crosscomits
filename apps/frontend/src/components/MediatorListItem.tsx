import { Avatar, Button, styled, Typography } from '@mui/material';
import { FunctionComponent, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

import { User } from '../interfaces/user';
import { replaceRouteParams, ROUTE_SEGEMENTS } from '../router';
import { getInitials } from '../utils/mediators';

interface Props {
  mediator: User;
}

export const MediatorListItem: FunctionComponent<Props> = ({ mediator }) => {
  const { t } = useTranslation();

  const fullName = useMemo(() => {
    return `${mediator.firstname} ${mediator.lastname}`;
  }, [mediator]);

  return (
    <MediatorsListItem>
      <Avatar src={mediator.img || ''} alt={fullName} sx={{ width: '96px', height: '96px' }}>
        {getInitials(fullName)}
      </Avatar>
      <div>
        <Typography variant="h6">{fullName}</Typography>
        <Typography variant="body1" color={theme => theme.palette.text.secondary}>
          {mediator.description}
        </Typography>
        <Typography
          color={theme => theme.palette.text.secondary}
          variant="body1"
          sx={{
            paddingTop: '8px',
          }}>{`${mediator.collectionsCount} ${t('mediators.collections')}, ${mediator.postsCount} ${t('mediators.posts')}`}</Typography>
      </div>
      <Button
        component={Link}
        to={replaceRouteParams(`${ROUTE_SEGEMENTS.MEDIATOR}${ROUTE_SEGEMENTS.COLLECTIONS}`, {
          mediatorId: mediator.id,
        })}
        variant="outlined"
        color="primary"
        size="large"
        sx={{ justifySelf: 'end' }}>
        {t('mediators.viewProfile')}
      </Button>
    </MediatorsListItem>
  );
};

const MediatorsListItem = styled('li')(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: '96px minmax(0, 65ch) minmax(196px, 1fr)',
  gap: theme.spacing(0, 3),
  alignItems: 'center',
  justifyItems: 'start',
  paddingRight: theme.spacing(3),

  [theme.breakpoints.down('md')]: {
    gridTemplateColumns: '96px minmax(0, 65ch) minmac(150px, 1fr)',
    gap: theme.spacing(0, 2),
    paddingRight: theme.spacing(2),
  },
  [theme.breakpoints.down('sm')]: {
    gridTemplateColumns: '1fr',
    gap: theme.spacing(2, 0),
  },
}));
