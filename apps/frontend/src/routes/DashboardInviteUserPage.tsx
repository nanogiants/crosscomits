import PersonAddAltIcon from '@mui/icons-material/PersonAddAlt';
import { Button, Checkbox, FormControlLabel, FormGroup, FormHelperText, Stack, TextField, Typography } from '@mui/material';
import { useFormik } from 'formik';
import { useMemo, useRef, useState } from 'react';
import * as Yup from 'yup';

import { DashboardAppbarbase } from '../components/DashboardAppbarBase';
import { LoadingOverlay } from '../components/LoadingOverlay';
import { ToastHandle, Toast } from '../components/Toast';
import { Backbutton } from '../components/buttons/Backbutton';
import { useRequiredUserRole } from '../hooks/useRequiredUserRole';
import { AccessRole } from '../interfaces/user';
import { ROUTE_SEGEMENTS } from '../router';
import { apiService } from '../services/api';
import { useUserStore } from '../store/user';
import { getBackendValidationErrors } from '../utils/errors';

interface InviteForm {
  email: string;
  roles: AccessRole[];
}

const validationSchema = Yup.object({
  email: Yup.string().email('Invalid email address').required('Required'),
  roles: Yup.array()
    .of(Yup.string().oneOf(['mediator', 'moderator'], 'Invalid role'))
    .min(1, 'At least one role is required')
    .required('At least one role is required'),
});

export function DashboardInviteUserPage() {
  const user = useUserStore(state => state.user);
  const [loading, setLoading] = useState(false);
  const toastRef = useRef<ToastHandle>(null);

  const checkRole = useRequiredUserRole();

  const onSubmit = async (values: InviteForm) => {
    try {
      setLoading(true);
      const token = await apiService.auth.createInviteToken({
        roles: values.roles,
      });
      const subject = 'Einladung zur Plattform';
      const body = `Hallo,\n\nDu wurdest eingeladen, der Plattform beizutreten. Bitte klicke auf den folgenden Link, um dich zu registrieren:\n\n${import.meta.env.VITE_FRONTEND_URL}/register?token=${token}\n\nVielen Dank!`;
      const mailtoLink = `mailto:${values.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      window.open(mailtoLink, '_blank');
    } catch (error) {
      toastRef.current?.showNotification(`Fehler beim Speichern des Profils: ${getBackendValidationErrors(error)}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  const formik = useFormik<InviteForm>({
    initialValues: {
      email: '',
      roles: [],
    },
    validationSchema,
    onSubmit: onSubmit,
    validateOnMount: true,
  });

  const allowedRolesToSet = useMemo<
    {
      label: string;
      value: AccessRole;
    }[]
  >(() => {
    if (!user) {
      return [];
    }
    if (checkRole(['admin'])) {
      return [
        {
          label: 'Moderator',
          value: 'moderator',
        },
        {
          label: 'Mediator',
          value: 'mediator',
        },
      ];
    }
    if (checkRole(['mediator'])) {
      return [
        {
          label: 'Moderator',
          value: 'moderator',
        },
      ];
    }
    return [];
  }, [checkRole, user]);

  return (
    <Stack>
      <DashboardAppbarbase>
        <Backbutton href={`${ROUTE_SEGEMENTS.DASHBOARD}`}></Backbutton>
      </DashboardAppbarbase>
      <Stack gap="16px" height="100%" padding="32px">
        <Typography variant="h5">Nutzer*in einladen</Typography>

        <TextField
          type="email"
          label="E-Mail Adresse"
          name="email"
          value={formik.values.email}
          error={formik.errors.email !== undefined && formik.touched.email}
          helperText={formik.errors.email !== undefined && formik.touched.email ? formik.errors.email : ''}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          variant="outlined"
        />

        {allowedRolesToSet.length !== 0 && (
          <>
            <FormGroup>
              {allowedRolesToSet.map(role => {
                return (
                  <FormControlLabel
                    key={role.value}
                    control={
                      <Checkbox
                        checked={formik.values.roles.includes(role.value)}
                        onChange={e => {
                          if (e.target.checked) {
                            formik.setFieldValue('roles', [...formik.values.roles, role.value]);
                          } else {
                            formik.setFieldValue(
                              'roles',
                              formik.values.roles.filter(r => r !== role.value),
                            );
                          }
                        }}
                        name={`roles-${role.value}`}
                      />
                    }
                    label={role.label}
                  />
                );
              })}
            </FormGroup>
            {formik.touched.roles && formik.errors.roles && <FormHelperText error>{formik.errors.roles}</FormHelperText>}
          </>
        )}

        <Button
          variant="contained"
          color="primary"
          startIcon={<PersonAddAltIcon />}
          disabled={!formik.isValid || loading}
          onClick={() => {
            formik.handleSubmit();
          }}>
          Einladen
        </Button>
      </Stack>
      <LoadingOverlay visible={loading} text="Warten..."></LoadingOverlay>
      <Toast ref={toastRef}></Toast>
    </Stack>
  );
}
