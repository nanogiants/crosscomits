import BugReportIcon from '@mui/icons-material/BugReport';
import CloseIcon from '@mui/icons-material/Close';
import NotificationsIcon from '@mui/icons-material/Notifications';
import SendIcon from '@mui/icons-material/Send';
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Fab,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useState } from 'react';

import { NotificationType } from '../interfaces/notification';
import { apiService } from '../services/api';
import { useUserStore } from '../store/user';

interface NotificationTemplate {
  type: NotificationType;
  title: string;
  description: string;
  payload: Record<string, any>;
}

const NOTIFICATION_TEMPLATES: NotificationTemplate[] = [
  {
    type: NotificationType.POST_PENDING_MODERATION,
    title: 'New Post Awaiting Review',
    description: 'A new post has been submitted and is waiting for moderation approval.',
    payload: {
      postId: 'debug-post-123',
      postTitle: 'Sample Post Title',
      authorId: 'debug-author-456',
      authorName: 'John Doe',
      submittedAt: new Date().toISOString(),
    },
  },
  {
    type: NotificationType.POST_PENDING_MODERATION,
    title: 'Post Approved',
    description: 'Your post has been approved and is now published.',
    payload: {
      postId: 'debug-post-456',
      postTitle: 'My Approved Post',
      approvedBy: 'moderator-123',
      approvedAt: new Date().toISOString(),
    },
  },
  {
    type: NotificationType.POST_PENDING_MODERATION,
    title: 'Post Rejected',
    description: 'Your post has been rejected. Please review the feedback and resubmit.',
    payload: {
      postId: 'debug-post-789',
      postTitle: 'My Rejected Post',
      rejectedBy: 'moderator-123',
      rejectedAt: new Date().toISOString(),
      reason: 'Content does not meet community guidelines',
    },
  },
  {
    type: NotificationType.POST_PENDING_MODERATION,
    title: 'Collection Published',
    description: 'Your collection has been published and is now available to the public.',
    payload: {
      collectionId: 'debug-collection-123',
      collectionTitle: 'My New Collection',
      publishedAt: new Date().toISOString(),
    },
  },
  {
    type: NotificationType.POST_PENDING_MODERATION,
    title: 'System Maintenance',
    description: 'The platform will undergo maintenance tonight from 2:00 AM to 4:00 AM.',
    payload: {
      maintenanceStart: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      maintenanceEnd: new Date(Date.now() + 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000).toISOString(),
      affectedServices: ['posts', 'collections', 'uploads'],
    },
  },
];

export function DebugNotificationPanel() {
  const { user } = useUserStore();
  const [open, setOpen] = useState(false);

  // Debug logging
  console.log('DebugNotificationPanel - User:', user);
  console.log('DebugNotificationPanel - User roles:', user?.roles);
  console.log('DebugNotificationPanel - Environment mode:', import.meta.env.MODE);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form state
  const [selectedTemplate, setSelectedTemplate] = useState<number>(0);
  const [customTitle, setCustomTitle] = useState('');
  const [customDescription, setCustomDescription] = useState('');
  const [useCustom, setUseCustom] = useState(false);

  // Check if user has permission (mediator, moderator or admin)
  const hasPermission = user?.roles?.includes('mediator') || user?.roles?.includes('moderator') || user?.roles?.includes('admin');

  // Don't render in production
  const isProduction = import.meta.env.MODE === 'production';

  console.log('DebugNotificationPanel - Has permission:', hasPermission);
  console.log('DebugNotificationPanel - Is production:', isProduction);

  if (isProduction || !hasPermission) {
    console.log('DebugNotificationPanel - Not rendering due to production or no permission');
    return null;
  }

  console.log('DebugNotificationPanel - Rendering component');

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);

    try {
      let title: string;
      let description: string;

      if (useCustom) {
        title = customTitle || 'Debug Notification';
        description = customDescription || 'This is a debug notification for testing purposes.';
      } else {
        const template = NOTIFICATION_TEMPLATES[selectedTemplate];
        title = template.title;
        description = template.description;
      }

      console.log('Creating debug notification with:', { title, description });
      console.log('API service:', apiService.notification);

      const result = await apiService.notification.createDebugNotification({
        title,
        description,
      });

      console.log('Debug notification created successfully:', result);

      setSuccess(true);
      setOpen(false);

      // Reset form
      setCustomTitle('');
      setCustomDescription('');
      setUseCustom(false);
      setSelectedTemplate(0);
    } catch (err: any) {
      console.error('Error creating debug notification:', err);
      console.error('Error response:', err.response);
      setError(err.response?.data?.message || 'Failed to create debug notification');
    } finally {
      setLoading(false);
    }
  };

  const currentTemplate = NOTIFICATION_TEMPLATES[selectedTemplate];

  return (
    <>
      {/* Floating Action Button */}
      <Fab
        color="secondary"
        aria-label="debug notifications"
        sx={{
          position: 'fixed',
          bottom: 16,
          right: 16,
          zIndex: 1000,
          backgroundColor: '#ff9800',
          '&:hover': {
            backgroundColor: '#f57c00',
          },
        }}
        onClick={() => setOpen(true)}>
        <BugReportIcon />
      </Fab>

      {/* Debug Panel Dialog */}
      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Stack direction="row" alignItems="center" gap={1}>
              <NotificationsIcon color="primary" />
              <Typography variant="h6">Debug Notification Panel</Typography>
            </Stack>
            <IconButton onClick={() => setOpen(false)}>
              <CloseIcon />
            </IconButton>
          </Stack>
        </DialogTitle>

        <DialogContent>
          <Stack spacing={3} sx={{ mt: 1 }}>
            <Alert severity="info">This debug panel is only available in development mode for mediators, moderators and admins.</Alert>

            {/* Template or Custom Toggle */}
            <Stack direction="row" spacing={2}>
              <Button variant={!useCustom ? 'contained' : 'outlined'} onClick={() => setUseCustom(false)} size="small">
                Use Template
              </Button>
              <Button variant={useCustom ? 'contained' : 'outlined'} onClick={() => setUseCustom(true)} size="small">
                Custom
              </Button>
            </Stack>

            {!useCustom ? (
              <>
                {/* Template Selection */}
                <FormControl fullWidth>
                  <InputLabel>Notification Template</InputLabel>
                  <Select
                    value={selectedTemplate}
                    label="Notification Template"
                    onChange={e => setSelectedTemplate(Number(e.target.value))}>
                    {NOTIFICATION_TEMPLATES.map((template, index) => (
                      <MenuItem key={`template-${template.type}`} value={index}>
                        {template.title}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                {/* Template Preview */}
                <Box sx={{ p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
                  <Typography variant="subtitle2" color="primary" gutterBottom>
                    Preview:
                  </Typography>
                  <Typography variant="body1" fontWeight="bold">
                    {currentTemplate.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {currentTemplate.description}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                    Type: {currentTemplate.type}
                  </Typography>
                </Box>
              </>
            ) : (
              <>
                {/* Custom Notification Form */}
                <TextField
                  fullWidth
                  label="Title"
                  value={customTitle}
                  onChange={e => setCustomTitle(e.target.value)}
                  placeholder="Enter notification title"
                />
                <TextField
                  fullWidth
                  label="Description"
                  value={customDescription}
                  onChange={e => setCustomDescription(e.target.value)}
                  placeholder="Enter notification description"
                  multiline
                  rows={3}
                />
              </>
            )}
          </Stack>
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setOpen(false)} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} variant="contained" disabled={loading} startIcon={<SendIcon />}>
            {loading ? 'Creating...' : 'Create Notification'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Success Snackbar */}
      <Snackbar
        open={success}
        autoHideDuration={4000}
        onClose={() => setSuccess(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}>
        <Alert onClose={() => setSuccess(false)} severity="success">
          Debug notification created successfully!
        </Alert>
      </Snackbar>

      {/* Error Snackbar */}
      <Snackbar
        open={!!error}
        autoHideDuration={6000}
        onClose={() => setError(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}>
        <Alert onClose={() => setError(null)} severity="error">
          {error}
        </Alert>
      </Snackbar>
    </>
  );
}
