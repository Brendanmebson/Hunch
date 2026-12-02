import * as Haptics from 'expo-haptics';

/** Haptic feedback for the moments that matter: tapping a pick and saving a slip. */
export const haptics = {
  pick: () => void Haptics.selectionAsync(),
  saved: () => void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
  blocked: () => void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning),
};
