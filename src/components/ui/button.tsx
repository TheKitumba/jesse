import React from "react";

import { Icon, type IconSource } from "@/components/icon/icon";
import { Tap } from "@/components/ui/tap";
import { Txt } from "@/components/ui/txt";
import { useColors } from "@/theme/scheme";

type Kind = "ink" | "soft" | "accent" | "ok" | "bad";

const BOX: Record<Kind, string> = {
    ink: "bg-ink",
    soft: "bg-card",
    accent: "bg-accent",
    ok: "bg-ok",
    bad: "bg-bad",
};

type ButtonProps = {
    label: string;
    onPress: () => void;
    kind?: Kind;
    icon?: IconSource;
    disabled?: boolean;
    outer?: string;
};

/** Full-width pill at the end of a step. */
export function Button({ label, onPress, kind = "ink", icon, disabled, outer = "w-full" }: ButtonProps) {
    const colors = useColors();
    const soft = kind === "soft";
    return (
        <Tap
            outer={outer}
            disabled={disabled}
            onPress={onPress}
            accessibilityState={{ disabled: !!disabled }}
            className={`h-[58px] flex-row items-center justify-center gap-2 rounded-full px-5 ${BOX[kind]} ${disabled ? "opacity-30" : ""}`}
        >
            {icon ? <Icon icon={icon} size={20} color={soft ? colors.ink : colors.onInk} /> : null}
            <Txt className={`font-semibold text-lg ${soft ? "text-ink" : "text-on-ink"}`}>{label}</Txt>
        </Tap>
    );
}

type RoundProps = {
    icon: IconSource;
    label: string;
    onPress: () => void;
    size?: number;
    kind?: "soft" | "ink" | "raised" | "accent";
    disabled?: boolean;
};

/** Circular icon button. `label` is what screen readers say. */
export function RoundButton({ icon, label, onPress, size = 48, kind = "soft", disabled }: RoundProps) {
    const colors = useColors();
    const box = { soft: "bg-card", ink: "bg-ink", raised: "bg-raised", accent: "bg-accent" }[kind];
    return (
        <Tap
            accessibilityLabel={label}
            onPress={onPress}
            disabled={disabled}
            hitSlop={6}
            className={`items-center justify-center rounded-full ${box}`}
            style={{ width: size, height: size }}
        >
            <Icon
                icon={icon}
                size={size * 0.44}
                color={kind === "ink" || kind === "accent" ? colors.onInk : colors.ink}
            />
        </Tap>
    );
}
