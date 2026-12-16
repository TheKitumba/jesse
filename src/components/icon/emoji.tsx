import React from "react";
import { Image } from "react-native";

import { EMOJIS } from "@/components/icon/emoji-map";

const FINDER = new RegExp(`(${Object.keys(EMOJIS).join("|")})`, "u");
/** Quick check: plain text, by far the most common, has nothing in these ranges. */
const MAYBE = /[⃣☀-➿⬀-⯿\ud83c-\ud83e]/;

/** Text cut where it has emojis; the emojis are at the odd positions. */
export function splitEmojis(text: string): string[] {
    return MAYBE.test(text) ? text.split(FINDER) : [text];
}

export function Emoji({ emoji, size, inline }: { emoji: string; size: number; inline?: boolean }) {
    return (
        <Image
            source={EMOJIS[emoji]}
            accessible={false}
            style={{ width: size, height: size, transform: inline ? [{ translateY: size * 0.14 }] : undefined }}
        />
    );
}
