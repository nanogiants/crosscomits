import { RevalidationState } from '@remix-run/router';
import { useState } from 'react';

import { ToastHandle } from '../components/Toast';
import { apiService } from '../services/api';

export const usePostModeration = (
  toastRef: React.RefObject<ToastHandle>,
  revalidator: {
    revalidate: () => void;
    state: RevalidationState;
  },
) => {
  const [requestPending, setRequestPending] = useState(false);

  const handleApprove = async (postId: string) => {
    if (requestPending) return;
    setRequestPending(true);
    try {
      await apiService.post.approvePost(postId);
      revalidator.revalidate();
    } catch (error) {
      toastRef.current?.showNotification('Fehler beim Freigeben des Beitrags.', 'error');
    } finally {
      setRequestPending(false);
    }
  };

  const handleReject = async (postId: string) => {
    if (requestPending) return;
    setRequestPending(true);
    try {
      await apiService.post.rejectPost(postId);
      revalidator.revalidate();
    } catch (error) {
      toastRef.current?.showNotification('Fehler beim Ablehnen des Beitrags.', 'error');
    } finally {
      setRequestPending(false);
    }
  };
  return {
    handleApprove,
    handleReject,
    requestPending,
  };
};
