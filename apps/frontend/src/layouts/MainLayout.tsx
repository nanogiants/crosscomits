import AccountCircle from '@mui/icons-material/AccountCircle';
import BallotIcon from '@mui/icons-material/BallotOutlined';
import CoPresentIcon from '@mui/icons-material/CoPresentOutlined';
import ContentPasteIcon from '@mui/icons-material/ContentPasteOutlined';
import Groups3Icon from '@mui/icons-material/Groups3';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import HomeIcon from '@mui/icons-material/HomeOutlined';
import InfoIcon from '@mui/icons-material/InfoOutlined';
import LogoutIcon from '@mui/icons-material/Logout';
import ManageAccountsIcon from '@mui/icons-material/ManageAccounts';
import PersonAddAltIcon from '@mui/icons-material/PersonAddAlt';
import SearchIcon from '@mui/icons-material/Search';
import SettingsIcon from '@mui/icons-material/Settings';
import {
  AppBar,
  Box,
  Divider,
  IconButton,
  InputBase,
  Link,
  LinkTypeMap,
  ListItemIcon,
  ListItemText,
  MenuItem,
  MenuList,
  Paper,
  Stack,
  Toolbar,
  Tooltip,
  Typography,
  alpha,
  styled,
} from '@mui/material';
import Menu from '@mui/material/Menu';
import { OverridableComponent } from '@mui/material/OverridableComponent';
import { Fragment, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { NavLink, Outlet, redirect, useLocation, useNavigate } from 'react-router-dom';

import Logo from '../assets/logo.webp';
import { DebugNotificationPanel } from '../components/DebugNotificationPanel';
import { LanguageSelector } from '../components/LanguageSelector';
import { NotificationDropdown } from '../components/NotificationDropdown';
import { HelpMediatorModal } from '../components/modals/HelpMediatorModal';
import { SettingsModal } from '../components/modals/SettingsModal';
import { isAuthenticated } from '../hooks/useIsAuthenticated';
import { useRequiredUserRole } from '../hooks/useRequiredUserRole';
import { ROUTE_SEGEMENTS } from '../router';
import { useUserStore } from '../store/user';

export async function mainLayoutLoader() {
  if (!isAuthenticated()) {
    throw redirect('/login');
  }
  return null;
}

export function MainLayout() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const userStore = useUserStore();
  const checkRole = useRequiredUserRole();
  const { t } = useTranslation();
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);

  const pages = useMemo(() => {
    const mediatorPages = [
      {
        title: '',
        items: [
          {
            title: t('dashboard.personalArea'),
            icon: HomeIcon,
            link: ROUTE_SEGEMENTS.DASHBOARD,
          },
          {
            title: t('dashboard.collections'),
            icon: BallotIcon,
            link: `${ROUTE_SEGEMENTS.DASHBOARD}${ROUTE_SEGEMENTS.COLLECTIONS}`,
          },
          {
            title: t('dashboard.posts'),
            icon: ContentPasteIcon,
            link: `${ROUTE_SEGEMENTS.DASHBOARD}${ROUTE_SEGEMENTS.POSTS}`,
          },
          {
            title: t('dashboard.h5pContent'),
            icon: ContentPasteIcon,
            link: `${ROUTE_SEGEMENTS.DASHBOARD}${ROUTE_SEGEMENTS.H5PS}`,
          },
          {
            title: t('dashboard.hymnContent'),
            icon: ContentPasteIcon,
            link: `${ROUTE_SEGEMENTS.DASHBOARD}${ROUTE_SEGEMENTS.HYMNS}`,
          },
          {
            title: t('navigation.mediators'),
            icon: CoPresentIcon,
            link: ROUTE_SEGEMENTS.MEDIATORS,
          },
        ],
      },
    ];

    const allPages = [];

    if (checkRole(['mediator'])) {
      allPages.push(...mediatorPages);
    }

    if (checkRole(['moderator'])) {
      allPages.push({
        title: '',
        items: [
          {
            title: t('dashboard.moderatePosts'),
            icon: ContentPasteIcon,
            link: `${ROUTE_SEGEMENTS.DASHBOARD}/moderation`,
          },
        ],
      });
    }

    if (checkRole(['admin'])) {
      allPages.push({
        title: '',
        items: [
          {
            title: t('dashboard.manageUsersRoles'),
            icon: ContentPasteIcon,
            link: `${ROUTE_SEGEMENTS.DASHBOARD}/administration`,
          },
        ],
      });
    }

    return allPages;
  }, [checkRole, t]);

  async function signOut() {
    await userStore.logout();

    navigate(ROUTE_SEGEMENTS.ROOT);
  }

  const [anchorElUser, setAnchorElUser] = useState<null | HTMLElement>(null);
  const handleOpenUserMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorElUser(event.currentTarget);
  };

  const handleCloseUserMenu = () => {
    setAnchorElUser(null);
  };

  const handleInfoIconClick = () => {
    setShowHelpModal(true);
  };

  const handleFAQIconClick = () => {
    navigate(ROUTE_SEGEMENTS.FAQ);
  };

  return (
    <Fragment>
      <AppBar
        color="default"
        position="relative"
        sx={{ zIndex: theme => theme.zIndex.drawer + 1, backgroundColor: '#fff', boxShadow: 'none' }}>
        <Toolbar sx={{ justifyContent: 'space-between' }}>
          <a href="/">
            <img src={Logo} alt="" height={36}></img>
          </a>
          <Stack direction="row" alignItems="center">
            <Search>
              <SearchIconWrapper>
                <SearchIcon color="inherit" />
              </SearchIconWrapper>
              <StyledInputBase placeholder={t('common.search')} inputProps={{ 'aria-label': t('accessibility.search') }} />
            </Search>
          </Stack>

          <Stack direction="row" alignItems="center">
            <Tooltip title={t('tooltips.language')}>
              <LanguageSelector />
            </Tooltip>
            <Tooltip title={t('tooltips.faq')}>
              <IconButton size="large" onClick={handleFAQIconClick} aria-label={t('accessibility.showFaqHelp')}>
                <HelpOutlineIcon />
              </IconButton>
            </Tooltip>
            <Tooltip title={t('tooltips.help')}>
              <IconButton size="large" onClick={handleInfoIconClick} aria-label={t('accessibility.showInfo')}>
                <InfoIcon />
              </IconButton>
            </Tooltip>
            <NotificationDropdown />
            <Tooltip title={t('tooltips.userMenu')}>
              <IconButton
                size="large"
                aria-label={t('accessibility.openUserMenu')}
                aria-controls="menu-appbar"
                aria-haspopup="true"
                onClick={handleOpenUserMenu}>
                {userStore.user?.img ? (
                  <img
                    alt=""
                    style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '50%',
                    }}
                    src={userStore.user?.img}></img>
                ) : (
                  <AccountCircle />
                )}
              </IconButton>
            </Tooltip>
            <Menu
              id="menu-appbar"
              sx={{ marginTop: '45px' }}
              anchorEl={anchorElUser}
              anchorOrigin={{
                vertical: 'top',
                horizontal: 'right',
              }}
              keepMounted
              transformOrigin={{
                vertical: 'top',
                horizontal: 'right',
              }}
              open={Boolean(anchorElUser)}
              onClose={handleCloseUserMenu}>
              {/* Language selector for mobile - only show on small screens */}
              <Box sx={{ display: { xs: 'block', md: 'none' } }}>
                <MenuItem>
                  <LanguageSelector />
                </MenuItem>
                <Divider />
              </Box>
              <MenuItem
                onClick={() => {
                  navigate(`${ROUTE_SEGEMENTS.DASHBOARD}${ROUTE_SEGEMENTS.PROFILE}/edit`);
                  handleCloseUserMenu();
                }}>
                <ListItemIcon>
                  <ManageAccountsIcon fontSize="small" />
                </ListItemIcon>
                {t('dashboard.profile')}
              </MenuItem>
              <MenuItem
                onClick={() => {
                  setShowSettingsModal(true);
                  handleCloseUserMenu();
                }}>
                <ListItemIcon>
                  <SettingsIcon fontSize="small" />
                </ListItemIcon>
                {t('dashboard.settings')}
              </MenuItem>
              <MenuItem
                onClick={() => {
                  navigate(`${ROUTE_SEGEMENTS.DASHBOARD}${ROUTE_SEGEMENTS.PROFILE}`);
                  handleCloseUserMenu();
                }}>
                <ListItemIcon>
                  <Groups3Icon fontSize="small" />
                </ListItemIcon>
                {t('dashboard.publicProfile')}
              </MenuItem>
              {checkRole(['mediator', 'admin']) && (
                <MenuItem
                  onClick={() => {
                    navigate(`${ROUTE_SEGEMENTS.DASHBOARD}${ROUTE_SEGEMENTS.INVITE_USER}`);
                    handleCloseUserMenu();
                  }}>
                  <ListItemIcon>
                    <PersonAddAltIcon fontSize="small" />
                  </ListItemIcon>
                  {t('dashboard.inviteUser')}
                </MenuItem>
              )}

              <Divider />
              <MenuItem onClick={signOut}>
                <ListItemIcon>
                  <LogoutIcon fontSize="small" />
                </ListItemIcon>
                {t('dashboard.logout')}
              </MenuItem>
            </Menu>
          </Stack>
        </Toolbar>
        <Divider />
      </AppBar>

      <PageContentContainer>
        <Box
          sx={{
            width: 320,
            flexDirection: 'column',
            display: { xs: 'none', md: 'flex' }, // Hide sidebar on mobile
          }}>
          <Toolbar />

          <Paper
            sx={{
              width: '100%',
              flex: 1,
            }}>
            <Stack spacing={3}>
              {pages.map((menu, menuIndex) => (
                <Stack key={`menu-${menu.title}-${menuIndex}`}>
                  {menu.title && (
                    <MenuList>
                      <MenuItem>
                        <Typography variant="h6">{menu.title}</Typography>
                      </MenuItem>
                    </MenuList>
                  )}
                  <MenuList>
                    {menu.items.map((item, itemIndex) => {
                      const Icon = item.icon;
                      const Content = () => (
                        <MenuItem selected={pathname === item.link} key={`item-${menuIndex}-${itemIndex}`}>
                          <ListItemIcon>
                            <Icon fontSize="small" />
                          </ListItemIcon>
                          <ListItemText>{item.title}</ListItemText>
                        </MenuItem>
                      );
                      if (item.link) {
                        return (
                          <StyledLink component={NavLink} to={item.link} key={`styled-link-${item.link}-${itemIndex}`}>
                            <Content />
                          </StyledLink>
                        );
                      }

                      return <Content />;
                    })}
                  </MenuList>
                </Stack>
              ))}
            </Stack>
          </Paper>
        </Box>
        <Stack width="100%" overflow="auto">
          <Box sx={{ flexGrow: 1, backgroundColor: '#F8FAFB' }}>
            <Outlet />
          </Box>
        </Stack>
      </PageContentContainer>
      {showHelpModal && <HelpMediatorModal open={showHelpModal} onClose={() => setShowHelpModal(false)} />}
      {showSettingsModal && <SettingsModal open={showSettingsModal} onClose={() => setShowSettingsModal(false)} />}
      <DebugNotificationPanel />
    </Fragment>
  );
}

const PageContentContainer = styled('div')({
  display: 'flex',
  flexGrow: 1,
});

const StyledLink = styled(Link)`
  text-decoration: none;
  color: inherit;

  &:focus,
  &:hover,
  &:visited,
  &:link,
  &:active {
    text-decoration: none;
  }
` as OverridableComponent<LinkTypeMap<object>>;

const Search = styled('div')(({ theme }) => ({
  position: 'relative',
  border: '1px solid rgba(0, 0, 0, 0.23)',
  borderRadius: theme.shape.borderRadius,
  '&:hover': {
    backgroundColor: alpha(theme.palette.common.white, 0.25),
  },
  marginLeft: 0,
  width: '100%',
  [theme.breakpoints.up('sm')]: {
    marginLeft: theme.spacing(1),
    width: '447px',
  },
}));

const SearchIconWrapper = styled('div')(({ theme }) => ({
  padding: theme.spacing(0, 2),
  height: '100%',
  position: 'absolute',
  pointerEvents: 'none',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
}));

const StyledInputBase = styled(InputBase)(({ theme }) => ({
  color: 'inherit',
  width: '100%',
  '& .MuiInputBase-input': {
    padding: theme.spacing(1, 1, 1, 0),
    // vertical padding + font size from searchIcon
    paddingLeft: `calc(1em + ${theme.spacing(4)})`,
  },
}));
