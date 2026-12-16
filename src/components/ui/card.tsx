import React from "react";
import { View } from "react-native";

import { Icon, type IconSource } from "@/components/icon/icon";
import { ArrowRight01Icon } from "@/components/icon/icons";
import { Tap } from "@/components/ui/tap";
import { Txt } from "@/components/ui/txt";
import { useColors } from "@/theme/scheme";

type CardProps = {
    children: React.ReactNode;
    icon?: IconSource;
    title?: string;
    action?: string;
    onAction?: () => void;
    className?: string;
};

export function Card({ children, icon, title, action, onAction, className = "" }: CardProps) {
    const colors = useColors();
    return (
        <View className={`rounded-card bg-card p-5 ${className}`}>
            {title ? (
                <View className="mb-4 flex-row items-center gap-2">
                    {icon ? <Icon icon={icon} size={19} color={colors.sub} /> : null}
                    <Txt className="flex-1 font-medium text-sub">{title}</Txt>
                    {action ? (
                        <Tap onPress={onAction} hitSlop={12} className="flex-row items-center">
                            <Txt className="font-medium text-sm text-mute">{action}</Txt>
                            <Icon icon={ArrowRight01Icon} size={16} color={colors.mute} />
                        </Tap>
                    ) : null}
                </View>
            ) : null}
            {children}
        </View>
    );
}

type RowProps = {
    /** Icon or emoji shown in the white circle. */
    icon?: IconSource;
    emoji?: string;
    title: string;
    sub?: string;
    value?: string;
    /** 0–1: draws the thin bar under the title. */
    progress?: number;
    right?: React.ReactNode;
    onPress?: () => void;
    accent?: boolean;
};

export function Bullet({ icon, emoji, accent }: Pick<RowProps, "icon" | "emoji" | "accent">) {
    const colors = useColors();
    return (
        <View className={`h-12 w-12 items-center justify-center rounded-full ${accent ? "bg-accent" : "bg-raised"}`}>
            {emoji ? <Txt className="text-xl">{emoji}</Txt> : null}
            {icon ? <Icon icon={icon} size={21} color={accent ? colors.onInk : colors.ink} /> : null}
        </View>
    );
}

export function Row({ icon, emoji, title, sub, value, progress, right, onPress, accent }: RowProps) {
    const colors = useColors();
    const body = (
        <>
            {icon || emoji ? <Bullet icon={icon} emoji={emoji} accent={accent} /> : null}
            <View className="flex-1">
                <View className="flex-row items-center gap-2">
                    <Txt className="flex-1 font-semibold">{title}</Txt>
                    {value ? <Txt className="font-semibold text-sm">{value}</Txt> : null}
                </View>
                {sub ? <Txt className="text-sm text-mute">{sub}</Txt> : null}
                {progress !== undefined ? <Bar value={progress} className="mt-2" /> : null}
            </View>
            {right ?? (onPress ? <Icon icon={ArrowRight01Icon} size={18} color={colors.mute} /> : null)}
        </>
    );
    const classes = "min-h-[52px] flex-row items-center gap-3";
    return onPress ? (
        <Tap outer="w-full" onPress={onPress} className={classes}>
            {body}
        </Tap>
    ) : (
        <View className={classes}>{body}</View>
    );
}

export function Bar({ value, className = "", dark }: { value: number; className?: string; dark?: boolean }) {
    return (
        <View className={`h-[5px] overflow-hidden rounded-full ${dark ? "bg-track" : "bg-raised"} ${className}`}>
            <View
                className="h-full rounded-full bg-accent"
                style={{ width: `${Math.round(Math.min(1, Math.max(0, value)) * 100)}%` }}
            />
        </View>
    );
}

/** Small grey pill that states something. */
export function Chip({
    label,
    icon,
    tone = "soft",
}: {
    label: string;
    icon?: IconSource;
    tone?: "soft" | "ok" | "accent";
}) {
    const colors = useColors();
    const box = { soft: "bg-card", ok: "bg-ok-soft", accent: "bg-accent-soft" }[tone];
    const text = { soft: "text-ink", ok: "text-ok", accent: "text-accent-text" }[tone];
    const tint = { soft: colors.ink, ok: colors.ok, accent: colors.accentText }[tone];
    return (
        <View className={`flex-row items-center gap-1.5 rounded-full px-4 py-2 ${box}`}>
            {icon ? <Icon icon={icon} size={16} color={tint} /> : null}
            <Txt className={`font-medium text-sm ${text}`}>{label}</Txt>
        </View>
    );
}

/** Outlined choice: black once chosen. */
export function Pill({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
    return (
        <Tap
            onPress={onPress}
            accessibilityState={{ selected: active }}
            className={`min-h-[44px] justify-center rounded-full border px-4 ${active ? "border-ink bg-ink" : "border-line bg-page"}`}
        >
            <Txt className={`font-medium text-sm ${active ? "text-on-ink" : "text-ink"}`}>{label}</Txt>
        </Tap>
    );
}
