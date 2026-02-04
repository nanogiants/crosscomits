import { Button, Stack, TextField, styled } from '@mui/material';
import { useFormik } from 'formik';
import { FunctionComponent } from 'react';
import * as Yup from 'yup';

export interface LoginFormValues {
  email: string;
  password: string;
}

interface Props {
  onSubmit: (values: LoginFormValues) => void;
  submitDisabled: boolean;
}

const validationSchema = Yup.object({
  email: Yup.string().email('Invalid email address').required('Required'),
  password: Yup.string().required('Required'),
});

export const LoginForm: FunctionComponent<Props> = ({ onSubmit, submitDisabled }) => {
  const formik = useFormik({
    initialValues: {
      email: '',
      password: '',
    },
    validationSchema,
    onSubmit: onSubmit,
    validateOnMount: true,
  });

  return (
    <Stack direction={'column'} width={'400px'} gap={'40px'}>
      <Stack
        spacing={2}
        sx={{
          width: '100%',
        }}>
        <TextField
          error={formik.errors.email !== undefined && formik.touched.email}
          helperText={formik.errors.email !== undefined && formik.touched.email ? formik.errors.email : ''}
          label="E-Mail Adresse"
          id="email"
          name="email"
          type="email"
          value={formik.values.email}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          variant="outlined"
        />
        <TextField
          error={formik.errors.password !== undefined && formik.touched.password}
          helperText={formik.errors.password !== undefined && formik.touched.password ? formik.errors.password : ''}
          label="Passwort"
          name="password"
          value={formik.values.password}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          type="password"
          variant="outlined"
        />
      </Stack>
      <BottomStack spacing={1}>
        <Button
          disabled={submitDisabled || !formik.isValid}
          onClick={() => formik.handleSubmit()}
          variant="contained"
          sx={{
            width: '100%',
          }}>
          Anmelden
        </Button>
      </BottomStack>
    </Stack>
  );
};

const BottomStack = styled(Stack)({
  width: '100%',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-end',
  justifyContent: 'flex-end',
  gap: '10px',
});
