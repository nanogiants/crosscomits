import { H5PEditorUI } from '@lumieducation/h5p-react';
import { Button, Stack } from '@mui/material';
import { useRef } from 'react';
import { useParams } from 'react-router-dom';

import { DashboardAppbarbase } from '../../components/DashboardAppbarBase';
import { Toast, ToastHandle } from '../../components/Toast';
import { Backbutton } from '../../components/buttons/Backbutton';
import { ROUTE_SEGEMENTS } from '../../router';
import { apiService } from '../../services/api';

export function DashboardH5PDetailsPage() {
  const { contentId } = useParams();

  const h5pEditor = useRef<H5PEditorUI>(null);
  const toastRef = useRef<ToastHandle>(null);

  if (!contentId) {
    return <div>Content ID is required</div>;
  }

  const save = async () => {
    if (!h5pEditor.current) {
      return;
    }
    try {
      await h5pEditor.current.save();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unbekannter Fehler';
      toastRef.current?.showNotification('Fehler beim Speichern des H5P-Inhalts: ' + errorMessage, 'error');
    }
  };

  const onSaved = (contentId: string) => {
    console.log('onSaved', contentId);
    toastRef.current?.showNotification('Gespeichert', 'success');
  };

  const onLoaded = (contentId: string, username: string) => {
    console.log('onLoaded', contentId, username);
  };

  const onSaveError = (error: string) => {
    console.error('onSaveError', error);
  };

  const loadContentCallback = async (contentId: string) => {
    try {
      return await apiService.h5p.getEdit(contentId);
    } catch (error) {
      toastRef.current?.showNotification('Fehler beim Laden des H5P-Inhalts', 'error');
      throw error;
    }
  };

  return (
    <Stack width={'100%'}>
      <DashboardAppbarbase>
        <Backbutton href={`${ROUTE_SEGEMENTS.DASHBOARD}${ROUTE_SEGEMENTS.H5PS}`}></Backbutton>
        <Stack direction="row" alignItems={'center'} gap={'16px'}>
          <Button
            onClick={() => {
              save();
            }}>
            Speichern
          </Button>
        </Stack>
      </DashboardAppbarbase>
      <Stack padding="32px">
        <Stack>
          <H5PEditorUI
            ref={h5pEditor}
            contentId={contentId}
            loadContentCallback={loadContentCallback}
            saveContentCallback={(contentId, requestBody) => {
              if (contentId) {
                return apiService.h5p.update(contentId, requestBody);
              }
              return apiService.h5p.create(requestBody);
            }}
            onSaved={onSaved}
            onLoaded={onLoaded}
            onSaveError={onSaveError}></H5PEditorUI>
        </Stack>
      </Stack>

      <Toast ref={toastRef}></Toast>
    </Stack>
  );
}
