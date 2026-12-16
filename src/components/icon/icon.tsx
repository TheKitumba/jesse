import { HugeiconsIcon, type HugeiconsProps } from "@hugeicons/react-native";
import React from "react";

import { useColors } from "@/theme/scheme";

export type IconSource = HugeiconsProps["icon"];

export function Icon({ size = 22, strokeWidth = 1.9, color, ...props }: HugeiconsProps) {
    const colors = useColors();
    return <HugeiconsIcon size={size} strokeWidth={strokeWidth} color={color ?? colors.ink} {...props} />;
}
