'use client';
import { styled } from '@mui/material/styles';
import { FunctionComponent, PropsWithChildren } from 'react';

const Circle = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: 40,
  height: 40,
  borderRadius: '50%',
  backgroundColor: theme.palette.primary.main,
}));

export const IconWithCircle: FunctionComponent<PropsWithChildren<unknown>> = ({ children }) => {
  return <Circle>{children}</Circle>;
};
