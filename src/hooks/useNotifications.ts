import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';

export interface Notification {
  id: string;
  userId: string;
  type: 'booking' | 'payment' | 'system' | 'reminder';
  title: string;
  message: string;
  read: boolean;
  createdAt: Date;
  actionUrl?: string;
  priority: 'low' | 'medium' | 'high';
}

export interface NotificationPreferences {
  email: boolean;
  push: boolean;
  sms: boolean;
  bookingReminders: boolean;
  paymentConfirmations: boolean;
  systemUpdates: boolean;
}

// Mock notifications data
const mockNotifications: Notification[] = [
  {
    id: '1',
    userId: '1',
    type: 'booking',
    title: 'Lesson Confirmed',
    message: 'Your driving lesson for tomorrow at 2:00 PM has been confirmed.',
    read: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 30), // 30 minutes ago
    actionUrl: '/dashboard?tab=bookings',
    priority: 'medium',
  },
  {
    id: '2',
    userId: '1',
    type: 'payment',
    title: 'Payment Successful',
    message: 'Your payment of $65 for the driving lesson has been processed.',
    read: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
    actionUrl: '/dashboard?tab=payments',
    priority: 'low',
  },
  {
    id: '3',
    userId: '1',
    type: 'reminder',
    title: 'Lesson Reminder',
    message: 'You have a driving lesson scheduled for tomorrow at 2:00 PM.',
    read: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 day ago
    actionUrl: '/dashboard?tab=bookings',
    priority: 'high',
  },
];

export function useNotifications() {
  const { data: session } = useSession();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [preferences, setPreferences] = useState<NotificationPreferences>({
    email: true,
    push: true,
    sms: false,
    bookingReminders: true,
    paymentConfirmations: true,
    systemUpdates: true,
  });

  // Load notifications
  const loadNotifications = useCallback(async () => {
    if (!session?.user?.id) return;

    setLoading(true);
    try {
      // In a real app, this would be an API call
      // const response = await fetch('/api/notifications');
      // const data = await response.json();
      
      // For now, use mock data filtered by user
      const userNotifications = mockNotifications.filter(
        notification => notification.userId === session.user.id
      );
      
      setNotifications(userNotifications);
    } catch (error) {
      console.error('Error loading notifications:', error);
    } finally {
      setLoading(false);
    }
  }, [session?.user?.id]);

  // Mark notification as read
  const markAsRead = useCallback(async (notificationId: string) => {
    try {
      // In a real app, this would be an API call
      // await fetch(`/api/notifications/${notificationId}/read`, { method: 'POST' });
      
      setNotifications(prev => 
        prev.map(notification => 
          notification.id === notificationId 
            ? { ...notification, read: true }
            : notification
        )
      );
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  }, []);

  // Mark all notifications as read
  const markAllAsRead = useCallback(async () => {
    try {
      // In a real app, this would be an API call
      // await fetch('/api/notifications/read-all', { method: 'POST' });
      
      setNotifications(prev => 
        prev.map(notification => ({ ...notification, read: true }))
      );
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
    }
  }, []);

  // Delete notification
  const deleteNotification = useCallback(async (notificationId: string) => {
    try {
      // In a real app, this would be an API call
      // await fetch(`/api/notifications/${notificationId}`, { method: 'DELETE' });
      
      setNotifications(prev => 
        prev.filter(notification => notification.id !== notificationId)
      );
    } catch (error) {
      console.error('Error deleting notification:', error);
    }
  }, []);

  // Create new notification
  const createNotification = useCallback(async (notification: Omit<Notification, 'id' | 'createdAt' | 'read'>) => {
    try {
      const newNotification: Notification = {
        ...notification,
        id: Date.now().toString(),
        createdAt: new Date(),
        read: false,
      };

      // In a real app, this would be an API call
      // await fetch('/api/notifications', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(newNotification),
      // });
      
      setNotifications(prev => [newNotification, ...prev]);
      
      // Show browser notification if permissions are granted
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(notification.title, {
          body: notification.message,
          icon: '/favicon.ico',
        });
      }
    } catch (error) {
      console.error('Error creating notification:', error);
    }
  }, []);

  // Update notification preferences
  const updatePreferences = useCallback(async (newPreferences: Partial<NotificationPreferences>) => {
    try {
      const updatedPreferences = { ...preferences, ...newPreferences };
      
      // In a real app, this would be an API call
      // await fetch('/api/notifications/preferences', {
      //   method: 'PUT',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(updatedPreferences),
      // });
      
      setPreferences(updatedPreferences);
    } catch (error) {
      console.error('Error updating notification preferences:', error);
    }
  }, [preferences]);

  // Request notification permission
  const requestPermission = useCallback(async () => {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    }
    return false;
  }, []);

  // Load notifications on mount
  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  // Computed values
  const unreadCount = notifications.filter(n => !n.read).length;
  const unreadNotifications = notifications.filter(n => !n.read);
  const readNotifications = notifications.filter(n => n.read);
  const highPriorityNotifications = notifications.filter(n => n.priority === 'high' && !n.read);

  return {
    notifications,
    unreadNotifications,
    readNotifications,
    highPriorityNotifications,
    unreadCount,
    loading,
    preferences,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    createNotification,
    updatePreferences,
    requestPermission,
    refresh: loadNotifications,
  };
}

// Hook for creating specific types of notifications
export function useNotificationHelpers() {
  const { createNotification } = useNotifications();
  const { data: session } = useSession();

  const notifyBookingConfirmed = useCallback((bookingTitle: string, date: string, time: string) => {
    if (!session?.user?.id) return;
    
    createNotification({
      userId: session.user.id,
      type: 'booking',
      title: 'Booking Confirmed',
      message: `Your ${bookingTitle} on ${date} at ${time} has been confirmed.`,
      priority: 'medium',
      actionUrl: '/dashboard?tab=bookings',
    });
  }, [createNotification, session?.user?.id]);

  const notifyPaymentSuccess = useCallback((amount: number, description: string) => {
    if (!session?.user?.id) return;
    
    createNotification({
      userId: session.user.id,
      type: 'payment',
      title: 'Payment Successful',
      message: `Your payment of $${amount} for ${description} has been processed.`,
      priority: 'low',
      actionUrl: '/dashboard?tab=payments',
    });
  }, [createNotification, session?.user?.id]);

  const notifyBookingReminder = useCallback((bookingTitle: string, date: string, time: string) => {
    if (!session?.user?.id) return;
    
    createNotification({
      userId: session.user.id,
      type: 'reminder',
      title: 'Lesson Reminder',
      message: `You have a ${bookingTitle} scheduled for ${date} at ${time}.`,
      priority: 'high',
      actionUrl: '/dashboard?tab=bookings',
    });
  }, [createNotification, session?.user?.id]);

  const notifySystemUpdate = useCallback((title: string, message: string) => {
    if (!session?.user?.id) return;
    
    createNotification({
      userId: session.user.id,
      type: 'system',
      title,
      message,
      priority: 'medium',
    });
  }, [createNotification, session?.user?.id]);

  return {
    notifyBookingConfirmed,
    notifyPaymentSuccess,
    notifyBookingReminder,
    notifySystemUpdate,
  };
}
