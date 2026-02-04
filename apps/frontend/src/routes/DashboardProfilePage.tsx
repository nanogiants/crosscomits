import { Avatar, Container, Stack, Typography } from '@mui/material';
import { useMemo } from 'react';
import { useLoaderData } from 'react-router-dom';

import { DashboardAppbarbase } from '../components/DashboardAppbarBase';
import { DashboardProfileLoaderData } from '../router/loader/dashboard/profile/profile';
import { getInitials } from '../utils/mediators';

export function DashboardProfilePage() {
  const { profile } = useLoaderData() as Awaited<DashboardProfileLoaderData>;

  const fullName = useMemo(() => {
    return `${profile.firstname} ${profile.lastname}`;
  }, [profile]);

  return (
    <Stack>
      <DashboardAppbarbase>
        <div></div>
        <div></div>
      </DashboardAppbarbase>

      <Container maxWidth="lg" sx={{ marginTop: '50px' }}>
        <Stack gap={'70px'}>
          <Stack direction="row" alignItems="flex-start" gap={{ xs: '8px', sm: '16px', md: '32px' }}>
            <Avatar src={profile.img ?? undefined} alt={'test'} sx={{ width: '96px', height: '96px' }}>
              {getInitials(`${profile.firstname} ${profile.lastname}`)}
            </Avatar>
            <Stack direction="column" flex={1}>
              <Typography variant="h4">{fullName}</Typography>
              <Typography variant="body1" color={theme => theme.palette.text.secondary} sx={{ display: { xs: 'none', md: 'block' } }}>
                {profile.description}
              </Typography>
            </Stack>
          </Stack>
          <Stack width="100%" gap="40px"></Stack>
        </Stack>
      </Container>
    </Stack>
  );
}
