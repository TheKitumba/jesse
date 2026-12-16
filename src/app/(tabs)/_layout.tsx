import { Tabs } from "expo-router";
import React from "react";

import { TabBar } from "@/components/ui/tab-bar";
import { useColors } from "@/theme/scheme";

export default function TabsLayout() {
    const { page } = useColors();
    return (
        <Tabs screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: page } }} tabBar={() => <TabBar />}>
            <Tabs.Screen name="index" options={{ title: "Início" }} />
            <Tabs.Screen name="biblioteca" options={{ title: "Biblioteca" }} />
            <Tabs.Screen name="conquistas" options={{ title: "Conquistas" }} />
            <Tabs.Screen name="eu" options={{ title: "Eu" }} />
        </Tabs>
    );
}
