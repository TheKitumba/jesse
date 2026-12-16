import React, { useEffect, useState } from "react";
import { View } from "react-native";

import { Icon } from "@/components/icon/icon";
import { Notification03Icon } from "@/components/icon/icons";
import { Button } from "@/components/ui/button";
import { Card, Pill } from "@/components/ui/card";
import { Txt } from "@/components/ui/txt";
import { clock, REMINDER_TIMES } from "@/engine/reminders";
import { currentReminders } from "@/hooks/use-reminders";
import { haptics } from "@/lib/haptics";
import { askPermission, openPhoneSettings, permission, type Permission, tryReminder } from "@/lib/reminders";
import { useSettingsStore } from "@/stores/settings-store";
import { useColors } from "@/theme/scheme";

/** Daily reminder: on or off, at what time, and a way to see one now. */
export function ReminderCard() {
    const colors = useColors();
    const { reminder, setReminder } = useSettingsStore();
    const [allowed, setAllowed] = useState<Permission>("undetermined");

    useEffect(() => {
        void permission().then(setAllowed);
    }, []);

    const turnOn = async () => {
        const status = await askPermission();
        setAllowed(status);
        if (status === "granted") {
            haptics.success();
            setReminder({ on: true });
        } else haptics.warning();
    };

    const sample = () => {
        const { plan, bookId } = currentReminders();
        const first = plan[0];
        void tryReminder(first ?? { title: "📖 Hora de ler", body: "O teu livro está onde o deixaste." }, bookId);
    };

    return (
        <Card title="Lembrete diário">
            <View className="flex-row flex-wrap gap-2">
                <Pill label="Ligado" active={reminder.on && allowed === "granted"} onPress={() => void turnOn()} />
                <Pill
                    label="Desligado"
                    active={!reminder.on || allowed !== "granted"}
                    onPress={() => setReminder({ on: false })}
                />
            </View>
            {allowed === "denied" ? (
                <View className="mt-4 gap-3 rounded-[18px] bg-bad-soft p-4">
                    <Txt className="text-sm text-bad">
                        As notificações do Jesse estão desligadas nos ajustes do telefone.
                    </Txt>
                    <Button label="Abrir os ajustes do telefone" kind="soft" onPress={openPhoneSettings} />
                </View>
            ) : null}
            {reminder.on && allowed === "granted" ? (
                <>
                    <Txt className="mb-3 mt-5 font-medium text-sub">A que horas</Txt>
                    <View className="flex-row flex-wrap gap-2">
                        {REMINDER_TIMES.map(({ hour, minute }) => (
                            <Pill
                                key={clock(hour, minute)}
                                label={clock(hour, minute)}
                                active={reminder.hour === hour && reminder.minute === minute}
                                onPress={() => setReminder({ hour, minute })}
                            />
                        ))}
                    </View>
                    <View className="mt-4 flex-row items-center gap-2">
                        <Icon icon={Notification03Icon} size={16} color={colors.mute} />
                        <Txt className="flex-1 text-sm text-mute">
                            Não chega nos dias em que já cumpriste a meta. Diz-te quantos dias seguidos tens a guardar.
                        </Txt>
                    </View>
                    <View className="mt-4">
                        <Button label="Experimentar agora" kind="soft" onPress={sample} />
                    </View>
                </>
            ) : (
                <Txt className="mt-3 text-sm text-mute">
                    Um toque por dia, à hora que escolheres, para não perderes a sequência.
                </Txt>
            )}
        </Card>
    );
}
