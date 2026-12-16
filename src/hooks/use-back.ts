import { useRouter } from "expo-router";

/** Back, or home when the screen was opened straight from a link. */
export function useBack() {
    const router = useRouter();
    return () => (router.canGoBack() ? router.back() : router.replace("/"));
}
