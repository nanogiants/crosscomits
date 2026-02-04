import ArticleIcon from '@mui/icons-material/Article';
import DeleteIcon from '@mui/icons-material/Delete';
import MarkAsReadIcon from '@mui/icons-material/DoneAll';
import NotificationsIcon from '@mui/icons-material/Notifications';
import {
  Badge,
  Box,
  Divider,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Menu,
  MenuItem,
  Stack,
  Tooltip,
  Typography,
  Button,
  Alert,
} from '@mui/material';
import { formatDistanceToNow } from 'date-fns';
import { de, enUS } from 'date-fns/locale';
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { useRequiredUserRole } from '../hooks/useRequiredUserRole';
import { Notification, NotificationType } from '../interfaces/notification';
import { ROUTE_SEGEMENTS, replaceRouteParams } from '../router';
import { useNotificationStore } from '../store/notifications';

export function NotificationDropdown() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const checkRole = useRequiredUserRole();

  const {
    notifications,
    unreadCount,
    loading,
    error,
    fetchNotifications,
    fetchUnreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearError,
  } = useNotificationStore();

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  // Only show notifications for moderators and admins
  const canViewNotifications = checkRole(['moderator', 'admin']);

  useEffect(() => {
    if (canViewNotifications) {
      fetchUnreadCount();
      const interval = setInterval(fetchUnreadCount, 30000); // Update every 30 seconds
      return () => clearInterval(interval);
    }
  }, [canViewNotifications, fetchUnreadCount]);

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    if (!canViewNotifications) return;

    setAnchorEl(event.currentTarget);
    if (notifications.length === 0) {
      fetchNotifications();
    }
  };

  const handleClose = () => {
    setAnchorEl(null);
    clearError();
  };

  const handleMarkAsRead = async (id: string, event: React.MouseEvent) => {
    event.stopPropagation();
    await markAsRead(id);
  };

  const handleDelete = async (id: string, event: React.MouseEvent) => {
    event.stopPropagation();
    await deleteNotification(id);
  };

  const handleNotificationClick = (notification: Notification) => {
    if (!notification.isRead) {
      markAsRead(notification.id);
    }

    // Handle navigation based on notification type
    if (notification.type === NotificationType.POST_PENDING_MODERATION && notification.payload?.postId) {
      navigate(
        replaceRouteParams(`${ROUTE_SEGEMENTS.DASHBOARD}${ROUTE_SEGEMENTS.MODERATION_POST}`, {
          postId: notification.payload.postId,
        }),
      );
    }

    handleClose();
  };

  const formatRelativeTime = (dateString: string) => {
    const date = new Date(dateString);
    const locale = i18n.language === 'de' ? de : enUS;

    try {
      return formatDistanceToNow(date, {
        addSuffix: true,
        locale,
      });
    } catch {
      return t('notifications.justNow');
    }
  };

  const getNotificationIcon = (type: NotificationType) => {
    switch (type) {
      case NotificationType.POST_PENDING_MODERATION:
        return <ArticleIcon fontSize="small" />;
      default:
        return <NotificationsIcon fontSize="small" />;
    }
  };

  if (!canViewNotifications) {
    return null;
  }

  return (
    <>
      <Tooltip title={t('tooltips.notifications')}>
        <IconButton
          size="large"
          onClick={handleClick}
          aria-label={t('accessibility.showNotifications')}
          aria-controls={open ? 'notification-menu' : undefined}
          aria-haspopup="true"
          aria-expanded={open ? 'true' : undefined}>
          <Badge badgeContent={unreadCount} color="error">
            <NotificationsIcon />
          </Badge>
        </IconButton>
      </Tooltip>
      <Menu
        id="notification-menu"
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        PaperProps={{
          sx: {
            width: 400,
            maxHeight: 500,
            overflow: 'auto',
          },
        }}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}>
        <Box sx={{ px: 2, py: 1 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Typography variant="h6">{t('notifications.title')}</Typography>
            {notifications.length > 0 && (
              <Button size="small" startIcon={<MarkAsReadIcon />} onClick={markAllAsRead} disabled={loading}>
                {t('notifications.markAllAsRead')}
              </Button>
            )}
          </Stack>
        </Box>
        <Divider />

        {error && (
          <Alert severity="error" sx={{ mx: 2, my: 1 }}>
            {error}
          </Alert>
        )}

        {loading ? (
          <MenuItem disabled>
            <Typography>{t('common.loading')}</Typography>
          </MenuItem>
        ) : notifications.length === 0 ? (
          <MenuItem disabled>
            <Typography color="textSecondary">{t('notifications.noNotifications')}</Typography>
          </MenuItem>
        ) : (
          <List sx={{ py: 0 }}>
            {notifications.map(notification => (
              <ListItem
                key={notification.id}
                onClick={() => handleNotificationClick(notification)}
                sx={{
                  cursor: 'pointer',
                  bgcolor: notification.isRead ? 'transparent' : 'action.hover',
                  '&:hover': {
                    bgcolor: 'action.selected',
                  },
                }}>
                <Box sx={{ mr: 1 }}>{getNotificationIcon(notification.type)}</Box>
                <ListItemText
                  primary={notification.title}
                  secondary={
                    <Box>
                      <Typography variant="body2" color="textSecondary">
                        {notification.description}
                      </Typography>
                      {notification.payload?.authorName && (
                        <Typography variant="caption" color="textSecondary">
                          {t('notifications.from')} {notification.payload.authorName}
                        </Typography>
                      )}
                      <Typography variant="caption" display="block" color="textSecondary">
                        {formatRelativeTime(notification.createdAt)}
                      </Typography>
                    </Box>
                  }
                />
                <Stack direction="row" spacing={1}>
                  {!notification.isRead && (
                    <Tooltip title={t('notifications.markAsRead')}>
                      <IconButton size="small" onClick={e => handleMarkAsRead(notification.id, e)}>
                        <MarkAsReadIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  )}
                  <Tooltip title={t('notifications.delete')}>
                    <IconButton size="small" onClick={e => handleDelete(notification.id, e)}>
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </Stack>
              </ListItem>
            ))}
          </List>
        )}
      </Menu>
    </>
  );
}
