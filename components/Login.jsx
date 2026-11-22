import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import React from "react";
import { Colors } from "../constants/Colors";
import { useRouter } from "expo-router";

export default function Login() {
  const router = useRouter();
  const { height } = useWindowDimensions();

  return (
    <View style={styles.root}>
      {/* The logo artwork has a black background, so the area behind it is black too. */}
      <Image
        source={require("./../assets/images/Journeycraft logo.png")}
        style={{ width: "100%", height: height * 0.5 }}
        resizeMode="cover"
      />
      <SafeAreaView style={styles.container} edges={["bottom", "left", "right"]}>
        <Text style={styles.title}>AI Travel Planner</Text>
        <Text style={styles.description}>
          Discover your next adventure effortlessly. Personalized Itineraries at
          your fingertips. Travel smarter with AI-driven Insights.
        </Text>

        <TouchableOpacity
          style={styles.button}
          onPress={() => router.push("auth/Sign-in")}
        >
          <Text style={styles.buttonText}>Get Started</Text>
        </TouchableOpacity>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#000" },
  container: {
    flex: 1,
    backgroundColor: Colors.WHITE,
    marginTop: -28,
    borderTopRightRadius: 30,
    borderTopLeftRadius: 30,
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontFamily: "outfit-Bold",
    textAlign: "center",
    marginTop: 12,
    color: Colors.PRIMARY,
  },
  description: {
    fontFamily: "outfit-Medium",
    fontSize: 17,
    textAlign: "center",
    color: Colors.GRAY,
    marginTop: 18,
  },
  button: {
    marginTop: "auto",
    marginBottom: 10,
    padding: 15,
    backgroundColor: Colors.PRIMARY,
    borderRadius: 99,
  },
  buttonText: {
    color: Colors.WHITE,
    textAlign: "center",
    fontSize: 17,
    fontFamily: "outfit-Bold",
  },
});
