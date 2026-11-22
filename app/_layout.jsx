import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Appearance } from "react-native";
import { CreateTripContext } from "./../context/CreateTripContext";
import { TripGenerationProvider } from "./../context/TripGenerationContext";
import { useState } from "react";

// The app is designed for a light theme. Without this, an iPhone in dark mode
// renders default text and TextInput text/placeholder in white on our white screens.
Appearance.setColorScheme("light");

export default function RootLayout() {
  useFonts({
    outfit: require("./../assets/fonts/Outfit-Regular.ttf"),
    "outfit-Bold": require("./../assets/fonts/Outfit-Bold.ttf"),
    "outfit-Medium": require("./../assets/fonts/Outfit-Medium.ttf"),
  });

  const [tripData, setTripData] = useState([]);
  return (
    <CreateTripContext.Provider value={{ tripData, setTripData }}>
      {/* Outlives every screen, so trip generation keeps running in the background. */}
      <TripGenerationProvider>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerShown: false,
          }}
        >
          <Stack.Screen name="(tabs)" />
        </Stack>
      </TripGenerationProvider>
    </CreateTripContext.Provider>
  );
}
