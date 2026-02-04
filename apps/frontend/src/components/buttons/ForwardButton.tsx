import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { Button, Link } from '@mui/material';
import { FunctionComponent } from 'react';

interface Props {
  href: string;
  label: string;
}

export const ForwardButton: FunctionComponent<Props> = ({ href, label }) => {
  return (
    <Button LinkComponent={Link} href={href} variant="text" color="primary" endIcon={<ArrowForwardIcon />}>
      {label}
    </Button>
  );
};
