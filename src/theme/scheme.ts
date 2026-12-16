import { useColorScheme } from "nativewind";
import { Platform, type ViewStyle } from "react-native";

import { type Colors, dark, light } from "@/theme/colors";

export function useIsDark() {
    return useColorScheme().colorScheme === "dark";
}

/** The colours for what can't take a class: icons, SVG, inputs and navigation. */
export function useColors(): Colors {
    return useIsDark() ? dark : light;
}

/** The one shadow of the app: what floats over the page (tab bar). */
export const SHADOW_FLOAT: ViewStyle =
    Platform.OS === "web"
        ? { boxShadow: "0 8px 30px rgba(0,0,0,0.12)" }
        : {
              shadowColor: "#000000",
              shadowOpacity: 0.13,
              shadowRadius: 22,
              shadowOffset: { width: 0, height: 8 },
              elevation: 10,
          };
