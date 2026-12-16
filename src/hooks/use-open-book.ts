import { useRouter } from "expo-router";
import { type ComponentRef, type RefObject } from "react";
import { type View } from "react-native";

import { useMomentStore } from "@/stores/moment-store";

export type ViewRef = ComponentRef<typeof View>;

/** Opens a book from where its cover is on screen: the reader grows the cover from there. */
export function useOpenBook() {
    const router = useRouter();
    const setOpening = useMomentStore((state) => state.setOpening);
    return (id: string, cover?: RefObject<ViewRef | null>) => {
        const go = () => router.push({ pathname: "/ler/[id]", params: { id } });
        if (!cover?.current) {
            setOpening(null);
            return go();
        }
        cover.current.measureInWindow((x, y, width, height) => {
            setOpening(width ? { id, x, y, width, height } : null);
            go();
        });
    };
}
