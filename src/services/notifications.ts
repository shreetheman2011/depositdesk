import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { Deposit } from '../types/deposit';

// Satisfy strict SDK 56 NotificationBehavior typing
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export const NotificationService = {
  async requestPermissions(): Promise<boolean> {
    const { status } = await Notifications.getPermissionsAsync();
    if (status !== 'granted') {
      const { status: newStatus } = await Notifications.requestPermissionsAsync();
      return newStatus === 'granted';
    }
    
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
      });
    }
    return true;
  },

  async scheduleReminders(deposit: Deposit, bankName: string): Promise<string[]> {
    const expiryDate = new Date(deposit.expiryDate);
    if (isNaN(expiryDate.getTime())) return [];

    const notificationIds: string[] = [];
    
    const intervals: [number, string, string][] = [
      [7, "Deposit Expiring Soon", `Your deposit at ${bankName} of $${deposit.amount} expires in 7 days.`],
      [3, "Urgent: Expiry Impending", `Your deposit at ${bankName} of $${deposit.amount} expires in 3 days.`],
      [0, "Deposit Matured Today", `Your deposit at ${bankName} of $${deposit.amount} matures today.`],
    ];

    for (const [daysBefore, title, body] of intervals) {
      const triggerDate = new Date(expiryDate);
      triggerDate.setDate(triggerDate.getDate() - daysBefore);
      triggerDate.setHours(9, 0, 0, 0);

      const now = new Date();
      const diffSeconds = Math.floor((triggerDate.getTime() - now.getTime()) / 1000);

      if (diffSeconds > 0) {
        try {
          const id = await Notifications.scheduleNotificationAsync({
            content: { title, body, sound: true },
            trigger: { 
              type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, // Solves Enum type-mismatch error
              seconds: diffSeconds, 
              repeats: false 
            },
          });
          notificationIds.push(id);
        } catch (err) {
          console.warn("Failed scheduling notification item:", err);
        }
      }
    }
    return notificationIds;
  },

  async cancelReminders(notificationIds: string[]): Promise<void> {
    for (const id of notificationIds) {
      try {
        await Notifications.cancelScheduledNotificationAsync(id);
      } catch (e) {
        console.warn("Failed canceling reminder ID:", id, e);
      }
    }
  },
};