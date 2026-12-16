import * as Haptics from "expo-haptics";

// Haptics never block or fail the action that triggered them.
const ignore = () => undefined;

export const haptics = {
    tap: () => Haptics.selectionAsync().catch(ignore),
    impact: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(ignore),
    success: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(ignore),
    warning: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(ignore),
    error: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(ignore),
};
