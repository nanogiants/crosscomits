import { AppBar, Toolbar } from '@mui/material';
import { PropsWithChildren } from 'react';

export const DashboardAppbarbase = ({ children }: PropsWithChildren) => {
  return (
    <AppBar position="relative" sx={{ backgroundColor: '#fff', color: '#000', boxShadow: 'none', borderBottom: '1px solid #c2c2c2' }}>
      <Toolbar sx={{ justifyContent: 'space-between' }}>{children}</Toolbar>
    </AppBar>
  );
};
