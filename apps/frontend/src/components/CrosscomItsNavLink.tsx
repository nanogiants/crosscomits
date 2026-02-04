import { Link } from '@mui/material';
import { PropsWithChildren } from 'react';
import { NavLink } from 'react-router-dom';

import theme from '../theme';

interface Props extends PropsWithChildren {
  to: string;
  onClick?: () => void;
}

export function CrosscomItsNavLink(props: Props) {
  return (
    <Link
      component={NavLink}
      to={props.to}
      onClick={props.onClick}
      sx={{
        color: theme.palette.secondary.main,
        fontWeight: 500,
        fontSize: 'normal',
        letterSpacing: '0.46px',
        lineHeight: '24px',
        '&.active': {
          color: theme.palette.primary.main,
        },
        textDecoration: 'none',
      }}>
      {props.children}
    </Link>
  );
}
