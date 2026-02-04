import AddIcon from '@mui/icons-material/Add';
import { Button, Menu, MenuItem } from '@mui/material';
import { FunctionComponent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

interface Props {
  baseHref: string;
}

export const NewPostButton: FunctionComponent<Props> = ({ baseHref }) => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [ancorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const handleOpenUserMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleCloseUserMenu = () => {
    setAnchorEl(null);
  };

  const getRoute = (param: string) => {
    return `${baseHref}?${param}`;
  };

  return (
    <div>
      <Button
        onClick={event => {
          handleOpenUserMenu(event);
        }}
        variant="contained"
        color="primary"
        startIcon={<AddIcon />}>
        {t('dashboard.newPost')}
      </Button>
      <Menu
        id="menu-appbar"
        sx={{ marginTop: '45px' }}
        anchorEl={ancorEl}
        anchorOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        keepMounted
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        open={Boolean(ancorEl)}
        onClose={handleCloseUserMenu}>
        <MenuItem
          onClick={() => {
            navigate(getRoute('type=article'));
            handleCloseUserMenu();
          }}>
          {t('dashboard.article')}
        </MenuItem>
        <MenuItem
          onClick={() => {
            navigate(getRoute('type=h5p'));
            handleCloseUserMenu();
          }}>
          {t('dashboard.h5p.h5p')}
        </MenuItem>
        <MenuItem
          onClick={() => {
            navigate(getRoute('type=hymn'));
            handleCloseUserMenu();
          }}>
          {t('dashboard.hypermediaNovel')}
        </MenuItem>
      </Menu>
    </div>
  );
};
