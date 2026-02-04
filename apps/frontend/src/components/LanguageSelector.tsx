import LanguageIcon from '@mui/icons-material/Language';
import { Box, ButtonBase, Menu, MenuItem, Stack, Typography } from '@mui/material';
import React, { useState, forwardRef } from 'react';
import { useTranslation } from 'react-i18next';

export const LanguageSelector = forwardRef<HTMLButtonElement, React.ComponentPropsWithoutRef<'button'>>((props, ref) => {
  const { i18n, t } = useTranslation();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLanguageChange = (language: string) => {
    i18n.changeLanguage(language);
    localStorage.setItem('language', language);
    handleClose();
  };

  const currentLanguage = i18n.language || 'de';
  const currentLanguageLabel = currentLanguage === 'de' ? 'Deutsch' : 'English';

  return (
    <Box>
      <ButtonBase
        ref={ref}
        {...props}
        onClick={handleClick}
        sx={{
          padding: '4px 8px',
          borderRadius: '4px',
          '&:hover': {
            backgroundColor: 'rgba(0, 0, 0, 0.04)',
          },
        }}
        aria-label={t('language.switchLanguage')}
        aria-controls={open ? 'language-menu' : undefined}
        aria-haspopup="true"
        aria-expanded={open ? 'true' : undefined}>
        <Stack direction="row" alignItems="center" spacing={1}>
          <LanguageIcon fontSize="small" />
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            {currentLanguageLabel}
          </Typography>
        </Stack>
      </ButtonBase>
      <Menu
        id="language-menu"
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        MenuListProps={{
          'aria-labelledby': 'language-button',
        }}>
        <MenuItem onClick={() => handleLanguageChange('de')} selected={currentLanguage === 'de'} sx={{ minWidth: 120 }}>
          <Stack direction="row" alignItems="center" spacing={1}>
            <span role="img" aria-label="German flag">
              🇩🇪
            </span>
            <Typography>{t('language.german')}</Typography>
          </Stack>
        </MenuItem>
        <MenuItem onClick={() => handleLanguageChange('en')} selected={currentLanguage === 'en'} sx={{ minWidth: 120 }}>
          <Stack direction="row" alignItems="center" spacing={1}>
            <span role="img" aria-label="US flag">
              🇺🇸
            </span>
            <Typography>{t('language.english')}</Typography>
          </Stack>
        </MenuItem>
      </Menu>
    </Box>
  );
});
