import { Button, Link, Stack, TextField, styled } from '@mui/material';
import { useFormik } from 'formik';
import { FunctionComponent, useState } from 'react';
import * as Yup from 'yup';

import { TermsAndConditionsModal } from '../../components/modals/TermsAndConditionsModal';
import { ROUTE_SEGEMENTS } from '../../router';

export interface RegisterFormValues {
  firstname: string;
  lastname: string;
  email: string;
  password: string;
  password2: string;
}

interface Props {
  onSubmit: (values: RegisterFormValues) => void;
  submitDisabled?: boolean;
}

const validationSchema = Yup.object({
  firstname: Yup.string().max(20, 'Must be 20 characters or less').required('Required'),
  lastname: Yup.string().max(20, 'Must be 20 characters or less').required('Required'),
  email: Yup.string().email('Invalid email address').required('Required'),
  password: Yup.string().min(8, 'Must be at least 8 characters').max(20, 'Must be 20 characters or less').required('Required'),
  password2: Yup.string().oneOf([Yup.ref('password')], 'Passwords must match'),
});

export const RegisterForm: FunctionComponent<Props> = ({ onSubmit, submitDisabled }) => {
  const [showTermsModal, setShowTermsModal] = useState(false);

  const formik = useFormik<RegisterFormValues>({
    initialValues: {
      firstname: '',
      lastname: '',
      email: '',
      password: '',
      password2: '',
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
          error={formik.errors.firstname !== undefined && formik.touched.firstname}
          helperText={formik.errors.firstname !== undefined && formik.touched.firstname ? formik.errors.firstname : ''}
          label="Vorname"
          name="firstname"
          value={formik.values.firstname}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          variant="outlined"
        />

        <TextField
          error={formik.errors.lastname !== undefined && formik.touched.lastname}
          helperText={formik.errors.lastname !== undefined && formik.touched.lastname ? formik.errors.lastname : ''}
          label="Nachname"
          name="lastname"
          value={formik.values.lastname}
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

        <TextField
          error={formik.errors.password2 !== undefined && formik.touched.password2}
          helperText={formik.errors.password2 !== undefined && formik.touched.password2 ? formik.errors.password2 : ''}
          label="Passwort wiederholen"
          name="password2"
          value={formik.values.password2}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          type="password"
          variant="outlined"
        />
      </Stack>
      <BottomStack spacing={1}>
        <Button
          disabled={submitDisabled || !formik.isValid}
          onClick={() => setShowTermsModal(true)}
          variant="contained"
          sx={{
            width: '100%',
          }}>
          Registrieren
        </Button>
        <Link href={ROUTE_SEGEMENTS.LOGIN}>Zurück zur Anmeldung</Link>
      </BottomStack>

      <TermsAndConditionsModal
        open={showTermsModal}
        onClose={() => setShowTermsModal(false)}
        onCompleteRegistration={() => {
          formik.submitForm();
        }}
      />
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
