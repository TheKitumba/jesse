import * as Notifications from "expo-notifications";
import { Linking, Platform } from "react-native";

import type { Reminder } from "@/engine/reminders";
import { logger } from "@/lib/logger";

const CHANNEL = "lembretes";

/** Notifications that arrive with the app open show as a banner too. */
Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldPlaySound: false,
        shouldSetBadge: false,
        shouldShowBanner: true,
        shouldShowList: true,
    }),
});

async function channel() {
    if (Platform.OS !== "android") return;
    await Notifications.setNotificationChannelAsync(CHANNEL, {
        name: "Lembrete diário",
        description: "Um toque por dia para não perderes a sequência",
        // eslint-disable-next-line import/namespace -- re-exported with `export *`, which the lint rule does not follow.
        importance: Notifications.AndroidImportance.HIGH,
        lightColor: "#EE7736",
        vibrationPattern: [0, 120, 80, 120],
    });
}

export type Permission = "granted" | "denied" | "undetermined";

/** "denied" only once the phone won't ask again: Android starts at "denied" before the first question. */
export async function permission(): Promise<Permission> {
    const { status, canAskAgain } = await Notifications.getPermissionsAsync();
    if (status === "granted") return "granted";
    return canAskAgain ? "undetermined" : "denied";
}

/** Asks while the phone still lets the app ask; after that, only the phone's settings can change it. */
export async function askPermission(): Promise<Permission> {
    await channel();
    const now = await permission();
    if (now !== "undetermined") return now;
    const { status, canAskAgain } = await Notifications.requestPermissionsAsync();
    if (status === "granted") return "granted";
    return canAskAgain ? "undetermined" : "denied";
}

export const openPhoneSettings = () => void Linking.openSettings().catch(() => undefined);

const PREFIX = "lembrete-";
const TRY = "experimentar";

/** Cancels the daily reminders only; the one sent by "Experimentar agora" stays. */
async function cancelDaily() {
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    await Promise.all(
        scheduled
            .filter((request) => request.identifier !== TRY)
            .map((request) => Notifications.cancelScheduledNotificationAsync(request.identifier))
    );
}

/**
 * Replaces the scheduled reminders with these. Fixed identifiers make it safe to run twice at once: the same day
 * is replaced, never doubled. Opening one goes to the book it names.
 */
export async function scheduleReminders(reminders: Reminder[], bookId?: string) {
    try {
        await cancelDaily();
        if (!reminders.length || (await permission()) !== "granted") return;
        await channel();
        for (const [index, reminder] of reminders.entries()) {
            await Notifications.scheduleNotificationAsync({
                identifier: `${PREFIX}${index}`,
                content: { title: reminder.title, body: reminder.body, data: { bookId }, color: "#EE7736" },
                trigger: {
                    type: Notifications.SchedulableTriggerInputTypes.DATE,
                    date: reminder.at,
                    channelId: CHANNEL,
                },
            });
        }
    } catch (error) {
        logger.warn("Lembretes:", error);
    }
}

export async function cancelReminders() {
    await cancelDaily().catch(() => undefined);
}

/** A reminder in a few seconds, to see what it looks like. */
export async function tryReminder(reminder: Omit<Reminder, "at">, bookId?: string) {
    await channel();
    await Notifications.scheduleNotificationAsync({
        identifier: TRY,
        content: { title: reminder.title, body: reminder.body, data: { bookId }, color: "#EE7736" },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 4, channelId: CHANNEL },
    });
}

/** Calls back with the book a tapped reminder names, also when the tap opened the app. */
export function onReminderOpened(open: (bookId?: string) => void) {
    const handle = (response: Notifications.NotificationResponse | null) => {
        if (!response) return;
        const bookId = response.notification.request.content.data?.bookId;
        open(typeof bookId === "string" ? bookId : undefined);
    };
    const last = Notifications.getLastNotificationResponse();
    if (last) {
        handle(last);
        Notifications.clearLastNotificationResponse();
    }
    const subscription = Notifications.addNotificationResponseReceivedListener(handle);
    return () => subscription.remove();
}
