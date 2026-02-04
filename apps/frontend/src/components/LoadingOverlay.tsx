import { Backdrop, CircularProgress, Stack, Typography } from '@mui/material';
import { FunctionComponent } from 'react';

interface Props {
  visible: boolean;
  text?: string;
}

export const LoadingOverlay: FunctionComponent<Props> = ({ visible, text }) => {
  return (
    <Backdrop sx={theme => ({ color: '#fff', zIndex: theme.zIndex.drawer + 1 })} open={visible}>
      <Stack direction="column" gap="20px" alignItems="center">
        <CircularProgress color="inherit" />
        {text && <Typography variant="body2">{text}</Typography>}
      </Stack>
    </Backdrop>
  );
};
