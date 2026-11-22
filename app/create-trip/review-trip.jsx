import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import React, { useContext, useEffect } from "react";
import { useNavigation, useRouter } from "expo-router";
import { Colors } from "../../constants/Colors";
import { lightHeader } from "../../constants/headerOptions";
import { CreateTripContext } from "../../context/CreateTripContext";
import { useTripGeneration } from "../../context/TripGenerationContext";
import { showToast } from "../../utils/toast";
import moment from "moment";
import AntDesign from "@expo/vector-icons/AntDesign";

function InfoRow({ icon, label, value }) {
  return (
    <View style={styles.row}>
      <View style={styles.iconBox}>{icon}</View>
      <View style={styles.rowText}>
        <Text style={styles.rowLabel}>{label}</Text>
        <Text style={styles.rowValue}>{value}</Text>
      </View>
    </View>
  );
}

export default function ReviewTrip() {
  const navigation = useNavigation();
  const { tripData } = useContext(CreateTripContext);
  const { status } = useTripGeneration();
  const router = useRouter();

  useEffect(() => {
    navigation.setOptions(lightHeader());
  }, []);

  const dates =
    moment(tripData?.startDate).format("DD MMM") +
    " To " +
    moment(tripData?.endDate).format("DD MMM") +
    `  (${tripData?.totalNoOfDays} days)`;

  return (
    <SafeAreaView style={styles.container} edges={["bottom", "left", "right"]}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Review your trip</Text>
        <Text style={styles.subtitle}>
          Before generating your trip, please review your selection
        </Text>

        <InfoRow
          icon={<Text style={styles.emoji}>📍</Text>}
          label="Destination"
          value={tripData?.locationInfo?.name}
        />
        <InfoRow
          icon={<AntDesign name="calendar" size={30} color={Colors.PRIMARY} />}
          label="Travel Date"
          value={dates}
        />
        <InfoRow
          icon={<Text style={styles.emoji}>🚌</Text>}
          label="Who is Traveling"
          value={tripData?.travelerCount?.title}
        />
        <InfoRow
          icon={<Text style={styles.emoji}>💰</Text>}
          label="Budget"
          value={tripData?.budget}
        />
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          onPress={() => {
            // One generation at a time: don't start a second while one is running.
            if (status === "generating") {
              showToast("A trip is already being built. Check My Trip for progress.");
              router.dismissTo("/mytrip");
              return;
            }
            router.push("/create-trip/generate-trip");
          }}
          style={styles.button}
        >
          <Text style={styles.buttonText}>Build My Trip</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => router.replace("/create-trip/search-place")}
          style={styles.editLink}
        >
          <Text style={styles.editText}>Go back to edit</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.WHITE },
  content: { paddingHorizontal: 25, paddingTop: 5, paddingBottom: 20 },
  title: { fontFamily: "outfit-Bold", fontSize: 32, color: Colors.PRIMARY },
  subtitle: {
    fontFamily: "outfit-Medium",
    fontSize: 18,
    color: Colors.PRIMARY,
    marginTop: 8,
  },
  row: { flexDirection: "row", alignItems: "center", marginTop: 25 },
  iconBox: { width: 44, alignItems: "center", marginRight: 14 },
  emoji: { fontSize: 30 },
  rowText: { flex: 1 },
  rowLabel: { fontFamily: "outfit-Medium", fontSize: 18, color: Colors.GRAY },
  rowValue: { fontFamily: "outfit-Medium", fontSize: 19, color: Colors.PRIMARY },
  footer: { paddingHorizontal: 25, paddingBottom: 15 },
  button: {
    padding: 15,
    backgroundColor: Colors.PRIMARY,
    borderRadius: 15,
  },
  buttonText: {
    textAlign: "center",
    color: Colors.WHITE,
    fontFamily: "outfit-Medium",
    fontSize: 18,
  },
  editLink: { paddingVertical: 14 },
  editText: {
    textAlign: "center",
    color: Colors.PRIMARY,
    fontFamily: "outfit-Medium",
    fontSize: 17,
  },
});
