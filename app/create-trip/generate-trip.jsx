import { Text, Image, TouchableOpacity, Alert, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import React, { useContext, useEffect, useRef, useState } from "react";
import { Colors } from "../../constants/Colors";
import { CreateTripContext } from "../../context/CreateTripContext";
import { useTripGeneration } from "../../context/TripGenerationContext";
import { useNavigation, usePreventRemove, useRouter } from "expo-router";

export default function GenerateTrip() {
  const { tripData } = useContext(CreateTripContext);
  const { status, destination, startGeneration, retry } = useTripGeneration();
  const navigation = useNavigation();
  const router = useRouter();

  const [leaving, setLeaving] = useState(false); // true once the user chose to leave on purpose
  const mounted = useRef(true);

  // Generation runs in the app-level provider, so it survives leaving this screen.
  // Setting `leaving` first lifts the back-block, then the effect below navigates.
  const goToMyTrips = () => setLeaving(true);

  useEffect(() => {
    if (leaving) router.dismissTo("/mytrip");
  }, [leaving]);

  useEffect(() => {
    mounted.current = true;
    // No swipe-back while building; leaving is only allowed via the prompt below.
    navigation.setOptions({ gestureEnabled: false, headerShown: false });

    startGeneration(tripData).then((result) => {
      // Only auto-navigate if the user is still watching this screen.
      if (result === "success" && mounted.current) goToMyTrips();
    });

    return () => {
      mounted.current = false;
    };
  }, []);

  // Block every way of going back (swipe, header, Android back button) while building.
  // usePreventRemove registers with the native stack, so it stops native back too.
  usePreventRemove(status === "generating" && !leaving, () => {
    Alert.alert(
      "Your trip is still being built",
      "You can keep using the app. We'll keep building it in the background and notify you when it's ready.",
      [
        { text: "Stay here", style: "cancel" },
        { text: "Continue in background", onPress: goToMyTrips },
      ],
    );
  });

  const failed = status === "error";

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>{failed ? "Something went wrong" : "Please Wait..."}</Text>
      <Text style={styles.subtitle}>
        {failed
          ? "We couldn't build your trip. Please try again."
          : `We are building your dream trip${destination ? ` to ${destination}` : ""}`}
      </Text>

      {!failed && (
        <Image
          source={require("./../../assets/images/Running.gif")}
          style={styles.image}
          resizeMode="contain"
        />
      )}

      {failed ? (
        <>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() =>
              retry().then((result) => {
                if (result === "success" && mounted.current) goToMyTrips();
              })
            }
          >
            <Text style={styles.primaryButtonText}>Try again</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.secondaryButton} onPress={goToMyTrips}>
            <Text style={styles.secondaryButtonText}>Back to My Trips</Text>
          </TouchableOpacity>
        </>
      ) : (
        <>
          <Text style={styles.hint}>
            This can take up to a minute. You can leave this screen — we'll keep
            building and notify you when it's done.
          </Text>
          <TouchableOpacity style={styles.secondaryButton} onPress={goToMyTrips}>
            <Text style={styles.secondaryButtonText}>Continue in background</Text>
          </TouchableOpacity>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.WHITE,
    paddingHorizontal: 25,
    justifyContent: "center",
  },
  title: {
    fontFamily: "outfit-Bold",
    fontSize: 30,
    textAlign: "center",
    color: Colors.PRIMARY,
  },
  subtitle: {
    fontFamily: "outfit-Medium",
    fontSize: 22,
    textAlign: "center",
    marginTop: 20,
    color: Colors.PRIMARY,
  },
  image: { width: "100%", height: 240, marginTop: 10 },
  hint: {
    fontFamily: "outfit",
    fontSize: 16,
    textAlign: "center",
    marginTop: 20,
    color: Colors.GRAY,
  },
  primaryButton: {
    padding: 15,
    backgroundColor: Colors.PRIMARY,
    borderRadius: 15,
    marginTop: 30,
  },
  primaryButtonText: {
    textAlign: "center",
    color: Colors.WHITE,
    fontFamily: "outfit-Medium",
    fontSize: 17,
  },
  secondaryButton: {
    padding: 15,
    borderWidth: 1,
    borderColor: Colors.PRIMARY,
    borderRadius: 15,
    marginTop: 20,
  },
  secondaryButtonText: {
    textAlign: "center",
    color: Colors.PRIMARY,
    fontFamily: "outfit-Medium",
    fontSize: 17,
  },
});
