import { Stack } from "expo-router";
import Colors from "@/constants/colors";

export default function ModalsLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: Colors.navyMid },
      }}
    >
      <Stack.Screen name="load" />
      <Stack.Screen name="redeem" />
      <Stack.Screen name="pay" />
      <Stack.Screen name="collect" />
    </Stack>
  );
}
