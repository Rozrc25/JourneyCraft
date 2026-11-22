import { View, Text, TouchableOpacity, Linking, StyleSheet } from "react-native";
import moment from "moment";
import React from "react";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Colors } from "../../constants/Colors";
import { isUrl } from "../../utils/tripPlan";
import { Disclaimer } from "./HotelsTab";

/**
 * The AI often invents flight dates unrelated to the trip (e.g. a past year). If a
 * flight's date falls outside the trip window, show the trip's own dates instead:
 * the first flight departs on the start date, the last returns on the end date.
 */
function displayDate(flight, index, total, tripStart, tripEnd) {
  const fmt = (m) => m.format("ddd, D MMM YYYY");
  if (!tripStart || !tripEnd) return flight.date;

  const parsed = flight.date ? moment(flight.date) : null;
  const inWindow =
    parsed?.isValid() &&
    parsed.isSameOrAfter(tripStart.clone().subtract(1, "day"), "day") &&
    parsed.isSameOrBefore(tripEnd.clone().add(1, "day"), "day");
  if (inWindow) return fmt(parsed);

  if (index === 0) return fmt(tripStart);
  if (index === total - 1) return fmt(tripEnd);
  return null;
}

/** Flight options. The Book button only appears when the AI gave a real link. */
export default function FlightsTab({ flights, tripStart, tripEnd }) {
  if (flights.length === 0) {
    return <Text style={styles.empty}>No flight options for this trip.</Text>;
  }

  return (
    <View style={styles.wrap}>
      {flights.map((f, i) => {
        const date = displayDate(f, i, flights.length, tripStart, tripEnd);
        return (
        <View key={i} style={styles.card}>
          <View style={styles.topRow}>
            <View style={styles.airlineBox}>
              <Text style={styles.plane}>✈️</Text>
              <Text style={styles.airline} numberOfLines={1}>
                {f.airline}
              </Text>
            </View>
            {f.price ? (
              <View style={styles.pricePill}>
                <Text style={styles.priceText}>{f.price}</Text>
              </View>
            ) : null}
          </View>

          <View style={styles.route}>
            <View style={styles.routeEnd}>
              <Text style={styles.routeLabel}>From</Text>
              <Text style={styles.routeValue} numberOfLines={2}>
                {f.departure ?? "—"}
              </Text>
            </View>
            <Ionicons name="arrow-forward" size={20} color={Colors.GRAY} />
            <View style={[styles.routeEnd, styles.routeEndRight]}>
              <Text style={styles.routeLabel}>To</Text>
              <Text style={[styles.routeValue, styles.right]} numberOfLines={2}>
                {f.arrival ?? "—"}
              </Text>
            </View>
          </View>

          <View style={styles.bottomRow}>
            {date ? <Text style={styles.date}>📅 {date}</Text> : <View />}
            {isUrl(f.bookingUrl) ? (
              <TouchableOpacity
                onPress={() => Linking.openURL(f.bookingUrl.trim())}
                style={styles.bookButton}
              >
                <Text style={styles.bookText}>Book</Text>
                <Ionicons name="open-outline" size={13} color={Colors.WHITE} />
              </TouchableOpacity>
            ) : null}
          </View>
        </View>
        );
      })}
      <Disclaimer text="Flights and prices are AI suggestions. Confirm details with the airline before booking." />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 14 },
  empty: { fontFamily: "outfit", color: Colors.GRAY, textAlign: "center", marginTop: 30 },
  card: {
    borderRadius: 20,
    backgroundColor: Colors.WHITE,
    borderWidth: 1,
    borderColor: "#eee",
    padding: 16,
    gap: 14,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  topRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 },
  airlineBox: { flex: 1, flexDirection: "row", alignItems: "center", gap: 8 },
  plane: { fontSize: 20 },
  airline: { flex: 1, fontFamily: "outfit-Bold", fontSize: 17, color: Colors.PRIMARY },
  pricePill: { backgroundColor: Colors.LIGHT_GRAY, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  priceText: { fontFamily: "outfit-Bold", fontSize: 14, color: Colors.PRIMARY },
  route: { flexDirection: "row", alignItems: "center", gap: 10 },
  routeEnd: { flex: 1 },
  routeEndRight: { alignItems: "flex-end" },
  routeLabel: { fontFamily: "outfit", fontSize: 12, color: Colors.GRAY },
  routeValue: { fontFamily: "outfit-Medium", fontSize: 15, color: Colors.PRIMARY },
  right: { textAlign: "right" },
  bottomRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  date: { fontFamily: "outfit-Medium", fontSize: 13, color: "#555" },
  bookButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Colors.PRIMARY,
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: 12,
  },
  bookText: { fontFamily: "outfit-Bold", fontSize: 13, color: Colors.WHITE },
});
