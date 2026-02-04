import BallotIcon from '@mui/icons-material/BallotOutlined';
import CloseIcon from '@mui/icons-material/Close';
import CoPresentIcon from '@mui/icons-material/CoPresentOutlined';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import InfoIcon from '@mui/icons-material/Info';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import LightbulbOutlinedIcon from '@mui/icons-material/LightbulbOutlined';
import MenuIcon from '@mui/icons-material/Menu';
import SearchIcon from '@mui/icons-material/Search';
import { AppBar, Box, Divider, Fab, IconButton, Stack, styled, Tooltip, Typography } from '@mui/material';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import React, { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Outlet, useNavigate, useParams } from 'react-router-dom';

import LogoVariant3 from '../assets/logo-variant3.webp';
import Logo from '../assets/logo.webp';
import { CrosscomItsNavLink } from '../components/CrosscomItsNavLink';
import { LanguageSelector } from '../components/LanguageSelector';
import { ScrollTop } from '../components/ScrollTop';
import { useOnboardingCarousel } from '../hooks/useOnboardingCarousel';
import { useRequiredUserRole } from '../hooks/useRequiredUserRole';
import { ROUTE_SEGEMENTS } from '../router';
import { backButtonPathBuilder } from '../utils/backButtonPathBuilder';

type Props = {
  searchBar: ReactNode;
  header?: ReactNode;
};
export function PublicMainLayout({ searchBar, header, ...props }: Props): JSX.Element {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { resetOnboardingCarousel } = useOnboardingCarousel();

  const checkRole = useRequiredUserRole();
  const params = useParams<{ mediatorId?: string; collectionId?: string; postId?: string }>();

  const [anchorElMobileNav, setAnchorElMobileNav] = React.useState<null | HTMLElement>(null);

  const handleOpenMobileNav = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorElMobileNav(event.currentTarget);
  };

  const handleCloseMobileNav = () => {
    setAnchorElMobileNav(null);
  };

  const backButtonPath = backButtonPathBuilder(params.mediatorId, params.collectionId, params.postId);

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
  if (checkRole(['mediator'])) {
    pages.items.push({
      title: t('navigation.dashboard'),
      icon: BallotIcon,
      link: ROUTE_SEGEMENTS.DASHBOARD,
    });
  }

  pages.items.push({
    title: t('navigation.faq'),
    icon: HelpOutlineIcon,
    link: ROUTE_SEGEMENTS.FAQ,
  });

  pages.items.push({
    title: t('navigation.about'),
    icon: InfoIcon,
    link: ROUTE_SEGEMENTS.ABOUT,
  });

  return (
    <div>
      <AppBar
        id="back-to-top-anchor"
        color="default"
        position="relative"
        sx={{
          zIndex: theme => theme.zIndex.drawer + 1,
          padding: { xs: '12px 24px', md: '26px 24px' },
          paddingBottom: {
            xs: '12px',
            md: backButtonPath ? '0px' : '26px',
          },
          backgroundColor: '#fff',
        }}>
        <Box
          sx={{
            flexGrow: 1,
            alignItems: 'center',
            justifyContent: 'space-between',
            display: { xs: 'flex', md: 'none' },
            backgroundColor: '#fff',
          }}>
          <Stack direction="row" alignItems="center" onClick={() => navigate(ROUTE_SEGEMENTS.ROOT)} style={{ cursor: 'pointer' }}>
            <img src={LogoVariant3} alt="CrossComITS Logo" height={40} />
            <Typography variant="h6" letterSpacing={'0.12px'} marginLeft={'16px'}>
              CrossCom
            </Typography>
          </Stack>
          <IconButton
            size="large"
            aria-label={t('navigation.menu')}
            aria-controls="menu-appbar-mobile"
            aria-haspopup="true"
            onClick={anchorElMobileNav ? handleCloseMobileNav : handleOpenMobileNav}>
            {anchorElMobileNav ? <CloseIcon /> : <MenuIcon />}
          </IconButton>
          <Menu
            id="menu-appbar-mobile"
            anchorPosition={{ top: 96, left: 0 }}
            marginThreshold={0}
            keepMounted
            anchorEl={anchorElMobileNav}
            anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
            transformOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            open={anchorElMobileNav !== null}
            onClose={handleCloseMobileNav}
            onClick={handleCloseMobileNav}
            sx={{
              display: { xs: 'block', md: 'none' },
              pointerEvents: 'none',
            }}
            slotProps={{
              paper: {
                sx: {
                  top: '72px !important',
                  width: '100%',
                  maxWidth: '100%',
                  maxHeight: '100%',
                  height: '100%',
                  left: '0px !important',
                  right: '0px',
                  boxShadow: 'unset',
                  pointerEvents: 'auto',
                },
              },
            }}>
            {pages.items.map(page => (
              <CrosscomItsNavLink key={page.title} to={page.link}>
                <MenuItem
                  key={page.title}
                  sx={{
                    fontSize: '18px',
                    fontWeight: 500,
                    letterSpacing: '0.12px',
                  }}>
                  {page.title}
                </MenuItem>
              </CrosscomItsNavLink>
            ))}
            <Divider />
            <MenuItem
              onClick={resetOnboardingCarousel}
              sx={{
                display: 'flex',
                gap: '8px',
                fontSize: '18px',
                fontWeight: 500,
                justifyContent: 'flex-start',
              }}>
              <LightbulbOutlinedIcon />
              {t('preferences.showOnboarding')}
            </MenuItem>
            <CrosscomItsNavLink to={`${ROUTE_SEGEMENTS.SEARCH}`}>
              <MenuItem
                sx={{
                  display: 'flex',
                  gap: '8px',
                  fontSize: '18px',
                  fontWeight: 500,
                  justifyContent: 'flex-start',
                }}>
                <LanguageSelector />
              </MenuItem>
              <MenuItem
                sx={{
                  marginTop: '8px',
                  display: 'flex',
                  gap: '8px',
                  fontSize: '18px',
                  fontWeight: 500,
                }}>
                <SearchIcon />
                {t('navigation.search')}
              </MenuItem>
            </CrosscomItsNavLink>
          </Menu>
        </Box>

        <Box sx={{ flexGrow: 1, justifyContent: 'space-between', display: { xs: 'none', md: 'flex' } }}>
          <Stack gap="24px" direction="row" alignItems="center">
            <img
              src={Logo}
              alt="CrossComITS Logo"
              height={44}
              onClick={() => navigate(ROUTE_SEGEMENTS.ROOT)}
              style={{ cursor: 'pointer' }}
            />
            {pages.items.map(page => (
              <CrosscomItsNavLink to={page.link} key={page.title}>
                {page.title}
              </CrosscomItsNavLink>
            ))}
          </Stack>
          <Stack direction="row" alignItems="center" gap="8px">
            <Tooltip title={t('preferences.showOnboarding')} arrow>
              <IconButton
                onClick={resetOnboardingCarousel}
                size="medium"
                aria-label={t('preferences.showOnboarding')}
                sx={{
                  color: 'primary.main',
                }}>
                <LightbulbOutlinedIcon />
              </IconButton>
            </Tooltip>
            <LanguageSelector />
            {searchBar}
          </Stack>
        </Box>
        {header}
      </AppBar>
      <PageContentContainer sx={{ flexDirection: 'column' }}>
        <Outlet />
        <ScrollTop {...props}>
          <Fab size="small" aria-label={t('common.scrollBackToTop')} color="primary">
            <KeyboardArrowUpIcon />
          </Fab>
        </ScrollTop>
      </PageContentContainer>
    </div>
  );
}

const PageContentContainer = styled('div')({
  display: 'flex',
});
