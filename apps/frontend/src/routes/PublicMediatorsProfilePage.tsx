import { Chip, Container, Link, Paper, Stack, styled, Typography } from '@mui/material';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useRouteLoaderData } from 'react-router-dom';

import { useRequiredUserRole } from '../hooks/useRequiredUserRole';
import { PublicWithMediatorLayoutLoaderData } from '../router/loader/layout/publicWithMediator';
import { useUserStore } from '../store/user';

export function PublicMediatorsProfilePage() {
  const loaderData = useRouteLoaderData('public-layout-mediator') as PublicWithMediatorLayoutLoaderData;
  const { t } = useTranslation();
  const user = useUserStore(state => state.user);
  const checkRole = useRequiredUserRole();

  const fullName = useMemo(() => {
    if (!loaderData.mediator) {
      return '';
    }
    return `${loaderData.mediator.firstname} ${loaderData.mediator.lastname}`;
  }, [loaderData.mediator]);

  // Check if current user can see email: always show to mediators/moderators, show to public if emailPublic is true
  const canSeeEmail = useMemo(() => {
    if (!loaderData.mediator?.email) return false;

    // If user is logged in and has mediator or moderator role, always show email
    if (user && checkRole(['mediator', 'moderator', 'admin'])) {
      return true;
    }

    // Otherwise, only show if the mediator has made their email public
    return loaderData.mediator.emailPublic;
  }, [loaderData.mediator, user, checkRole]);

  return (
    <Container maxWidth="lg" sx={{ marginTop: '50px' }}>
      <Stack direction="row" alignItems="flex-start" gap={{ xs: '8px', sm: '16px', md: '32px' }}>
        <ProfileImage
          sx={{
            width: {
              xs: '75px',
              sm: '100px',
              md: '253px',
            },
            height: {
              xs: 'auto',
              md: '253px',
            },
          }}
          alt={fullName}
          src={loaderData.mediator?.img ?? undefined}
        />
        <Stack width="100%" gap="40px">
          <Paper variant="elevation" elevation={1} square={false} sx={{ display: 'flex', padding: '16px' }}>
            <Stack direction="column" gap="16px">
              <Typography variant="body2" fontWeight="medium" color="rgba(55, 71, 79, 1)">
                {t('profile.contact')}
              </Typography>
              <Stack direction="row" gap="16px">
                <Typography variant="body1" color={theme => theme.palette.text.primary} width="76px">
                  {t('profile.phone')}
                </Typography>
                <Typography variant="body1" color={theme => theme.palette.text.secondary}>
                  {loaderData.mediator?.phone}
                </Typography>
              </Stack>
              {canSeeEmail && (
                <Stack direction="row" gap="16px">
                  <Typography variant="body1" color={theme => theme.palette.text.primary} width="76px">
                    {t('profile.email')}
                  </Typography>
                  <Typography variant="body1" color={theme => theme.palette.text.secondary}>
                    <Link href={`mailto:${loaderData.mediator?.email}`}>{loaderData.mediator?.email}</Link>
                  </Typography>
                </Stack>
              )}
            </Stack>
          </Paper>

          <Paper variant="elevation" elevation={1} square={false} sx={{ display: 'flex', padding: '16px' }}>
            <Stack direction="column" gap="16px">
              <Typography variant="body2" fontWeight="medium" color="rgba(55, 71, 79, 1)">
                {t('profile.aboutMe')}
              </Typography>
              <Stack direction="row" gap="16px">
                <Typography variant="body1" color={theme => theme.palette.text.primary} width="76px">
                  {t('profile.job')}
                </Typography>
                <Typography variant="body1" color={theme => theme.palette.text.secondary}>
                  {loaderData.mediator?.job}
                </Typography>
              </Stack>
              <Stack direction="row" gap="16px">
                <Typography variant="body1" color={theme => theme.palette.text.primary} width="76px">
                  {t('profile.languages')}
                </Typography>
                <Typography variant="body1" color={theme => theme.palette.text.secondary}>
                  {loaderData.mediator?.languages.join(', ')}
                </Typography>
              </Stack>
              <Stack direction="row" gap="16px">
                <Typography variant="body1" color={theme => theme.palette.text.primary} width="76px">
                  {t('profile.interests')}
                </Typography>
                <Typography variant="body1" color={theme => theme.palette.text.secondary}>
                  {loaderData.mediator?.interests.join(', ')}
                </Typography>
              </Stack>
            </Stack>
          </Paper>

          <Paper variant="elevation" elevation={1} square={false} sx={{ display: 'flex', padding: '16px' }}>
            <Stack direction="column" gap="16px">
              <Typography variant="body2" fontWeight="medium" color="rgba(55, 71, 79, 1)">
                {t('profile.skills')}
              </Typography>
              <Stack direction="row" gap="16px">
                {loaderData.mediator?.tags?.map((tag, i) => <Chip key={i} label={tag} color="primary" />)}
              </Stack>
            </Stack>
          </Paper>
        </Stack>
      </Stack>
    </Container>
  );
}

const ProfileImage = styled('img')`
  max-width: 253px;
  max-height: 253px;
  width: auto;
  height: auto;
  object-fit: cover;
  border-radius: 50%;
`;
