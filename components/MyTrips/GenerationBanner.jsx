import { View, Text, ActivityIndicator, TouchableOpacity, StyleSheet } from "react-native";
import React from "react";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Colors } from "../../constants/Colors";
import { useTripGeneration } from "../../context/TripGenerationContext";

/** Shows background trip-generation progress at the top of My Trip. */
export default function GenerationBanner() {
  const { status, destination, dismiss, retry } = useTripGeneration();

  if (status === "idle") return null;

  if (status === "generating") {
    return (
      <View style={[styles.banner, styles.progress]}>
        <ActivityIndicator size="small" color={Colors.WHITE} />
        <View style={styles.textBox}>
          <Text style={styles.title}>Building your trip…</Text>
          <Text style={styles.body} numberOfLines={1}>
            {destination ? `${destination} — ` : ""}we'll notify you when it's ready
          </Text>
        </View>
      </View>
    );
  }

  const ok = status === "success";
  return (
    <View style={[styles.banner, ok ? styles.success : styles.error]}>
      <Ionicons
        name={ok ? "checkmark-circle" : "alert-circle"}
        size={24}
        color={Colors.WHITE}
      />
      <View style={styles.textBox}>
        <Text style={styles.title}>{ok ? "Your trip is ready" : "Trip generation failed"}</Text>
        <Text style={styles.body} numberOfLines={1}>
          {ok ? `${destination} was added to your trips` : "Tap retry to try again"}
        </Text>
      </View>
      {!ok && (
        <TouchableOpacity onPress={() => retry()} style={styles.action}>
          <Text style={styles.actionText}>Retry</Text>
        </TouchableOpacity>
      )}
      <TouchableOpacity
        onPress={dismiss}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Ionicons name="close" size={20} color={Colors.WHITE} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 14,
    marginTop: 15,
  },
  progress: { backgroundColor: Colors.PRIMARY },
  success: { backgroundColor: "#1e8e3e" },
  error: { backgroundColor: "#c62828" },
  textBox: { flex: 1 },
  title: { fontFamily: "outfit-Bold", fontSize: 15, color: Colors.WHITE },
  body: { fontFamily: "outfit", fontSize: 13, color: Colors.WHITE, opacity: 0.9 },
  action: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.2)",
  },
  actionText: { fontFamily: "outfit-Medium", fontSize: 14, color: Colors.WHITE },
});
