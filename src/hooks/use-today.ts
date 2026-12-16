import { useEffect, useState } from "react";
import { AppState } from "react-native";

import { dayKey } from "@/engine/day";

/** Today, kept right when the app is left open past midnight. */
export function useToday(): string {
    const [day, setDay] = useState(() => dayKey());
    useEffect(() => {
        const refresh = () => setDay(dayKey());
        const timer = setInterval(refresh, 60_000);
        const listener = AppState.addEventListener("change", refresh);
        return () => {
            clearInterval(timer);
            listener.remove();
        };
    }, []);
    return day;
}
