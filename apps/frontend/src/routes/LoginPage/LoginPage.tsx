import LockIcon from '@mui/icons-material/Lock';
import { Box, Stack, Typography, styled } from '@mui/material';
import { FunctionComponent, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { IconWithCircle } from '../../components/IconWithCircle';
import { Toast, ToastHandle } from '../../components/Toast';
import { apiService } from '../../services/api';
import { useUserStore } from '../../store/user';
import { getBackendValidationErrors } from '../../utils/errors';

import { LoginForm, LoginFormValues } from './LoginForm';

interface Props {
  redirectTo?: string;
  style?: React.CSSProperties;
}

export const LoginPage: FunctionComponent<Props> = ({ redirectTo, style }) => {
  const userStore = useUserStore();
  const navigate = useNavigate();

  const toastRef = useRef<ToastHandle>(null);

  const [loading, setLoading] = useState(false);

  const onSubmit = async (values: LoginFormValues) => {
    try {
      setLoading(true);
      const res = await apiService.auth.login(values);
      userStore.setUser(res.user);
      navigate(redirectTo ?? '/dashboard');
    } catch (error) {
      toastRef.current?.showNotification(`Fehler bei der Registrierung: ${getBackendValidationErrors(error)}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ContainerBox style={style}>
      <TopStack spacing={2}>
        <IconWithCircle>
          <LockIcon />
        </IconWithCircle>
        <Typography variant="h5" gutterBottom>
          Anmelden
        </Typography>
      </TopStack>
      <LoginForm onSubmit={onSubmit} submitDisabled={loading}></LoginForm>

      <Toast ref={toastRef}></Toast>
    </ContainerBox>
  );
};

const ContainerBox = styled(Box)({
  width: '100%',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '40px',
});

const TopStack = styled(Stack)({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
});
