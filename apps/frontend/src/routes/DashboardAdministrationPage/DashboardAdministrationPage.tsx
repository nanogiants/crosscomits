import { Avatar, Checkbox, Chip, FormControlLabel, Pagination, Stack, Typography } from '@mui/material';
import { useRef, useState } from 'react';
import { useLoaderData, useRevalidator } from 'react-router-dom';

import { DashboardAppbarbase } from '../../components/DashboardAppbarBase';
import { Toast, ToastHandle } from '../../components/Toast';
import { useSearchParamState } from '../../hooks/useSearchParamState';
import { User } from '../../interfaces/user';
import {
  DashboardAdministrationData,
  DashboardAdministrationDataLoaderParams,
} from '../../router/loader/dashboard/administration/administration';
import { apiService } from '../../services/api';

export function DashboardAdministrationPage() {
  const { administrationData } = useLoaderData() as Awaited<DashboardAdministrationData>;
  const revalidator = useRevalidator();
  const [, setParam] = useSearchParamState<DashboardAdministrationDataLoaderParams>();

  const toastRef = useRef<ToastHandle>(null);

  const [saving, setSaving] = useState(false);
  const onSave = async (user: User, isModerator: boolean) => {
    try {
      setSaving(true);
      await apiService.administration.updateUserModeratorRole(user.id, isModerator);
      toastRef.current?.showNotification('Gespeichert.', 'success');
      revalidator.revalidate();
    } catch (error) {
      toastRef.current?.showNotification('Failed to save changes.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Stack width={'100%'} height={'100%'}>
      <DashboardAppbarbase>
        <Typography variant="h6" fontWeight={700} color="primary.main">
          Rollenmanagement
        </Typography>
      </DashboardAppbarbase>
      <Stack padding="32px" flex={1} justifyContent={'space-between'}>
        <Stack direction="column" gap={2} maxWidth={800}>
          {administrationData.data.map((user, index) => (
            <Stack
              key={index}
              direction="row"
              alignItems="center"
              justifyContent="space-between"
              sx={{ background: index % 2 === 0 ? '#f9f9f9' : '#fff', borderRadius: 2, p: 2 }}>
              <Stack direction="row" alignItems="center" gap={2}>
                <Avatar sx={{ bgcolor: user.roles.includes('moderator') ? 'primary.main' : 'grey.400' }}>
                  {user.email[0]?.toUpperCase()}
                </Avatar>
                <Stack>
                  <Typography fontWeight={500}>{user.email}</Typography>
                  <Stack direction="row" gap={1} mt={0.5}>
                    {user.roles.map(role => (
                      <Chip key={role} label={role} size="small" color={role === 'moderator' ? 'primary' : 'default'} />
                    ))}
                  </Stack>
                </Stack>
              </Stack>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={user.roles.includes('moderator')}
                    onChange={e => {
                      const checked = e.target.checked;

                      onSave(user, checked);
                    }}
                  />
                }
                label="Moderator"
                disabled={saving}
                sx={{ marginLeft: 2 }}
              />
            </Stack>
          ))}
        </Stack>
        <Pagination
          count={administrationData.meta.pageCount}
          page={administrationData.meta.page}
          onChange={(_, v) => {
            setParam('page', v.toString());
          }}
        />

        <Toast ref={toastRef}></Toast>
      </Stack>
    </Stack>
  );
}
