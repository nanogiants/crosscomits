import LockIcon from '@mui/icons-material/Lock';
import { Box, Stack, Typography, styled } from '@mui/material';
import { FunctionComponent, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { IconWithCircle } from '../../components/IconWithCircle';
import { Toast, ToastHandle } from '../../components/Toast';
import { useSearchParamState } from '../../hooks/useSearchParamState';
import { apiService } from '../../services/api';
import { useUserStore } from '../../store/user';
import { getBackendValidationErrors } from '../../utils/errors';

import { RegisterForm, RegisterFormValues } from './RegisterForm';

interface Props {
  redirectTo?: string;
  style?: React.CSSProperties;
}

export const RegisterPage: FunctionComponent<Props> = ({ redirectTo, style }) => {
  const userStore = useUserStore();
  const navigate = useNavigate();

  const toastRef = useRef<ToastHandle>(null);

  const [loading, setLoading] = useState(false);

  const [params] = useSearchParamState<{ token?: string }>();

  useEffect(() => {
    if (!params.token) {
      toastRef.current?.showNotification('Registrierung nicht möglich: Token fehlt', 'error');
      navigate('/login');
    }
  }, [params.token, navigate]);

  const onSubmit = async (values: RegisterFormValues) => {
    if (!params.token) {
      return;
    }
    try {
      setLoading(true);
      const res = await apiService.auth.register({
        token: params.token,
        ...values,
      });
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
          Registrieren
        </Typography>
      </TopStack>
      <RegisterForm onSubmit={onSubmit} submitDisabled={loading}></RegisterForm>

      <Toast ref={toastRef}></Toast>
    </ContainerBox>
  );
};

const ContainerBox = styled(Box)({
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
