import { Button, Checkbox, Container, FormControlLabel, FormHelperText, Paper, Stack, TextField, Typography } from '@mui/material';
import { useFormik } from 'formik';
import { isEqual } from 'lodash';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLoaderData, useRevalidator } from 'react-router-dom';
import * as Yup from 'yup';

import { DashboardAppbarbase } from '../components/DashboardAppbarBase';
import { LoadingOverlay } from '../components/LoadingOverlay';
import { ProfileImageEdit } from '../components/ProfileImageEdit';
import { Toast, ToastHandle } from '../components/Toast';
import { DashboardEditProfileLoaderData } from '../router/loader/dashboard/profile/edit';
import { apiService } from '../services/api';
import { useUserStore } from '../store/user';
import { base64ToFile } from '../utils/base64';
import { getBackendValidationErrors } from '../utils/errors';

interface ProfileForm {
  firstname: string;
  lastname: string;
  email: string;
  emailPublic?: boolean;
  description: string;
  phone: string;
  job: string;
  address: {
    street: string;
    streetNumber: string;
    city: string;
    zip: string;
  };
}

const validationSchema = Yup.object({
  firstname: Yup.string().max(20, 'Must be 20 characters or less').required('Required'),
  lastname: Yup.string().max(20, 'Must be 20 characters or less').required('Required'),
  email: Yup.string().email('Invalid email address').required('Required'),
  emailPublic: Yup.boolean(),
  description: Yup.string().max(250, 'Must be 250 characters or less'),
  phone: Yup.string().max(20, 'Must be 20 characters or less'),
  job: Yup.string().max(100, 'Must be 100 characters or less'),
  address: Yup.object({
    street: Yup.string().max(100, 'Must be 100 characters or less').required('Required'),
    streetNumber: Yup.string().max(20, 'Must be 20 characters or less').required('Required'),
    city: Yup.string().max(100, 'Must be 100 characters or less').required('Required'),
    zip: Yup.string().max(20, 'Must be 20 characters or less').required('Required'),
  }),
});

export function DashboardEditProfilePage() {
  const { profile } = useLoaderData() as Awaited<DashboardEditProfileLoaderData>;
  const revalidator = useRevalidator();
  const userStore = useUserStore();
  const { t } = useTranslation();

  const toastRef = useRef<ToastHandle>(null);

  const [saving, setSaving] = useState(false);
  const [image, setImage] = useState<string | null>(null);

  const getFormikValuesFromProfile = (profile: DashboardEditProfileLoaderData['profile']) => {
    return {
      firstname: profile.firstname,
      lastname: profile.lastname,
      email: profile.email,
      emailPublic: profile.emailPublic,
      description: profile.description,
      job: profile.job,
      phone: profile.phone,
      address: {
        street: profile.address.street,
        streetNumber: profile.address.streetNumber,
        city: profile.address.city,
        zip: profile.address.zip,
      },
    };
  };

  const formik = useFormik<ProfileForm>({
    initialValues: getFormikValuesFromProfile(profile),
    validationSchema,
    onSubmit: async (values: ProfileForm) => {
      try {
        setSaving(true);
        await apiService.user.updateProfile({
          ...values,
          imagefile: image ? await base64ToFile(image, 'profile-image.png') : null,
        });
        revalidator.revalidate();
      } catch (error) {
        toastRef.current?.showNotification(`Fehler beim Speichern des Profils: ${getBackendValidationErrors(error)}`, 'error');
      } finally {
        setSaving(false);
      }
    },
  });

  const updateUser = async () => {
    const user = await apiService.user.getSelf();
    userStore.setUser(user);
  };

  useEffect(() => {
    formik.setValues(getFormikValuesFromProfile(profile));
    setImage(null);
    updateUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile]);

  const fullName = useMemo(() => {
    return `${formik.values.firstname} ${formik.values.lastname}`;
  }, [formik.values]);

  const saveable = useMemo(() => {
    const hasChanges = !isEqual(formik.values, getFormikValuesFromProfile(profile)) || image !== null;
    return hasChanges && formik.isValid && !formik.isSubmitting;
  }, [formik.values, profile, formik.isValid, formik.isSubmitting, image]);
  return (
    <Stack>
      <DashboardAppbarbase>
        <div></div>
        <div>
          <Button
            onClick={() => {
              formik.handleSubmit();
            }}
            disabled={!saveable}>
            {t('dashboard.save')}
          </Button>
        </div>
      </DashboardAppbarbase>

      <Container maxWidth="lg" sx={{ marginTop: '50px' }}>
        <Stack gap={'70px'}>
          <Stack direction="row" alignItems="flex-start" gap={{ xs: '8px', sm: '16px', md: '32px' }}>
            <ProfileImageEdit src={image || profile.img} onChange={setImage} />
            <Stack direction="column" flex={1}>
              <Typography variant="h4">{fullName}</Typography>
              <TextField
                multiline
                name="description"
                error={formik.errors.description !== undefined && formik.touched.description}
                helperText={formik.errors.description !== undefined && formik.touched.description ? formik.errors.description : ''}
                value={formik.values.description}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                variant="standard"
              />
            </Stack>
          </Stack>
          <Stack width="100%" gap="40px">
            <Paper variant="elevation" elevation={1} square={false} sx={{ display: 'flex', padding: '16px' }}>
              <Stack direction="column" gap="16px" flex={1}>
                <Typography variant="body2" fontWeight="medium" color="rgba(55, 71, 79, 1)">
                  {t('dashboard.yourData')}
                </Typography>
                <Stack direction="row" gap="16px" flex={1}>
                  <TextField
                    sx={{
                      flex: 1,
                    }}
                    label="Vorname"
                    name="firstname"
                    error={formik.errors.firstname !== undefined && formik.touched.firstname}
                    helperText={formik.errors.firstname !== undefined && formik.touched.firstname ? formik.errors.firstname : ''}
                    value={formik.values.firstname}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}></TextField>
                  <TextField
                    sx={{
                      flex: 1,
                    }}
                    label="Nachname"
                    name="lastname"
                    error={formik.errors.lastname !== undefined && formik.touched.lastname}
                    helperText={formik.errors.lastname !== undefined && formik.touched.lastname ? formik.errors.lastname : ''}
                    value={formik.values.lastname}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}></TextField>
                </Stack>
                <Stack direction="row" gap="16px" flex={1}>
                  <TextField
                    sx={{
                      flex: 1,
                    }}
                    label="Straße"
                    name="address.street"
                    error={formik.errors.address?.street !== undefined && formik.touched.address?.street}
                    helperText={
                      formik.errors.address?.street !== undefined && formik.touched.address?.street ? formik.errors.address?.street : ''
                    }
                    value={formik.values.address?.street}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}></TextField>
                  <TextField
                    sx={{
                      flex: 1,
                    }}
                    label="Hausnummer"
                    name="address.streetNumber"
                    error={formik.errors.address?.streetNumber !== undefined && formik.touched.address?.streetNumber}
                    helperText={
                      formik.errors.address?.streetNumber !== undefined && formik.touched.address?.streetNumber
                        ? formik.errors.address?.streetNumber
                        : ''
                    }
                    value={formik.values.address?.streetNumber}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}></TextField>
                </Stack>
                <Stack direction="row" gap="16px" flex={1}>
                  <TextField
                    sx={{
                      flex: 1,
                    }}
                    label="PLZ"
                    name="address.zip"
                    error={formik.errors.address?.zip !== undefined && formik.touched.address?.zip}
                    helperText={formik.errors.address?.zip !== undefined && formik.touched.address?.zip ? formik.errors.address?.zip : ''}
                    value={formik.values.address?.zip}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}></TextField>
                  <TextField
                    sx={{
                      flex: 1,
                    }}
                    label="Stadt"
                    name="address.city"
                    error={formik.errors.address?.city !== undefined && formik.touched.address?.city}
                    helperText={
                      formik.errors.address?.city !== undefined && formik.touched.address?.city ? formik.errors.address?.city : ''
                    }
                    value={formik.values.address?.city}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}></TextField>
                </Stack>
                <Stack direction="row" gap="16px" flex={1}>
                  <TextField
                    sx={{
                      flex: 1,
                    }}
                    label="E-Mail"
                    name="email"
                    error={formik.errors.email !== undefined && formik.touched.email}
                    helperText={formik.errors.email !== undefined && formik.touched.email ? formik.errors.email : ''}
                    value={formik.values.email}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}></TextField>
                  <TextField
                    sx={{
                      flex: 1,
                    }}
                    label="Telefon"
                    name="phone"
                    error={formik.errors.phone !== undefined && formik.touched.phone}
                    helperText={formik.errors.phone !== undefined && formik.touched.phone ? formik.errors.phone : ''}
                    value={formik.values.phone}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}></TextField>
                </Stack>
                <Stack direction="row" gap="16px" flex={1}>
                  <TextField
                    sx={{
                      flex: 1,
                    }}
                    label="Job"
                    name="job"
                    error={formik.errors.job !== undefined && formik.touched.job}
                    helperText={formik.errors.job !== undefined && formik.touched.job ? formik.errors.job : ''}
                    value={formik.values.job}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}></TextField>
                </Stack>
                <Stack direction="column" gap="16px" flex={1}>
                  <FormControlLabel
                    label={t('profile.emailPublicLabel')}
                    control={
                      <Checkbox
                        name="emailPublic"
                        checked={formik.values.emailPublic}
                        onChange={event => {
                          formik.setFieldValue('emailPublic', event.target.checked);
                        }}></Checkbox>
                    }
                  />
                  <FormHelperText sx={{ marginTop: 0, marginLeft: 0 }}>{t('profile.emailVisibilityNote')}</FormHelperText>
                </Stack>
              </Stack>
            </Paper>
          </Stack>
        </Stack>
      </Container>
      <LoadingOverlay visible={saving} text={t('dashboard.saving')}></LoadingOverlay>
      <Toast ref={toastRef}></Toast>
    </Stack>
  );
}
