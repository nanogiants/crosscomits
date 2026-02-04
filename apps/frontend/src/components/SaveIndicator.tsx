import { Stack, Typography } from '@mui/material';
import CircularProgress from '@mui/material/CircularProgress';
import { FunctionComponent } from 'react';
import { useTranslation } from 'react-i18next';

import { useDelayedBooleanSwitch } from '../hooks/useDelayedBooleanSwitch';

interface Props {
  saving: boolean;
  minDuration?: number;
}

export const SaveIndicator: FunctionComponent<Props> = ({ saving, minDuration = 1000 }) => {
  const savingInternal = useDelayedBooleanSwitch(saving, minDuration, 'false');
  const { t } = useTranslation();

  if (savingInternal) {
    return (
      <Stack direction={'row'} alignItems={'center'} gap={'8px'}>
        <CircularProgress size={20} />
        <Typography variant="body2" color={theme => theme.palette.text.secondary}>
          {t('dashboard.saving')}
        </Typography>
      </Stack>
    );
  }
  return (
    <Stack direction={'row'} alignItems={'center'}>
      <Typography variant="body2" color={theme => theme.palette.text.secondary}>
        {t('common.saved')}
      </Typography>
    </Stack>
  );
};
