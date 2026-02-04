import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { Button, Link } from '@mui/material';
import { FunctionComponent } from 'react';
import { useTranslation } from 'react-i18next';

interface Props {
  href: string;
}

export const Backbutton: FunctionComponent<Props> = ({ href }) => {
  const { t } = useTranslation();

  return (
    <Button LinkComponent={Link} href={href} variant="text" color="primary" startIcon={<ArrowBackIcon />}>
      {t('common.back')}
    </Button>
  );
};
