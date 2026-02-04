import CloseIcon from '@mui/icons-material/Close';
import { Alert, Box, IconButton, Typography } from '@mui/material';
import { FunctionComponent } from 'react';
import { useTranslation } from 'react-i18next';

interface Props {
  onClose: () => void;
}

export const CollectionsGuideline: FunctionComponent<Props> = ({ onClose }) => {
  const { t } = useTranslation();

  return (
    <Alert
      severity="info"
      sx={{
        mb: 3,
        '& .MuiAlert-message': {
          width: '100%',
        },
      }}
      action={
        <IconButton aria-label="close" color="inherit" size="small" onClick={onClose}>
          <CloseIcon fontSize="inherit" />
        </IconButton>
      }>
      <Box>
        <Typography variant="h6" sx={{ mb: 1, fontWeight: 500 }}>
          <span role="img" aria-label="Bookmark">
            🔖
          </span>{' '}
          {t('guidelines.collections.title')}
        </Typography>
        <Typography variant="body2" paragraph>
          {t('guidelines.collections.description')}
        </Typography>
        <Typography variant="body2" paragraph>
          <span role="img" aria-label="Sparkles">
            ✨
          </span>{' '}
          {t('guidelines.collections.tip')}
        </Typography>
        <Typography variant="body2">
          <span role="img" aria-label="Settings">
            ⚙️
          </span>{' '}
          {t('guidelines.collections.settings')}
        </Typography>
      </Box>
    </Alert>
  );
};
