import { View, Text, StyleSheet } from "react-native";
import React from "react";
import { useRouter } from "expo-router";
import { Colors } from "../../constants/Colors";
import { confirmDeleteTrip } from "../../utils/tripHelpers";
import TripHeroCard from "./TripHeroCard";
import UserTripCard from "./UserTripCard";

/**
 * `trips` are already parsed and sorted (see sortTrips). The first one is featured;
 * `onDelete(docId)` lets the parent drop a trip from its list once it's deleted.
 */
export default function UserTripList({ trips, onDelete, afterFeatured }) {
  const router = useRouter();

  if (!trips || trips.length === 0) return null;

  const [featured, ...others] = trips;
  const openTrip = (trip) =>
    router.push({
      pathname: "trip-details",
      params: { trip: JSON.stringify(trip.raw) },
    });
  const askDelete = (trip) => confirmDeleteTrip(trip.docId, trip.name, onDelete);

  return (
    <View>
      <Text style={styles.label}>
        {featured.status.kind === "past" ? "Latest trip" : "Next trip"}
      </Text>
      <TripHeroCard
        trip={featured}
        onPress={() => openTrip(featured)}
        onDelete={() => askDelete(featured)}
      />

      {afterFeatured}

      {others.length > 0 && (
        <>
          <Text style={[styles.label, styles.labelSpaced]}>
            All trips <Text style={styles.count}>{others.length}</Text>
          </Text>
          <View style={styles.list}>
            {others.map((trip) => (
              <UserTripCard
                key={trip.docId}
                trip={trip}
                onPress={() => openTrip(trip)}
                onDelete={() => askDelete(trip)}
              />
            ))}
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    fontFamily: "outfit-Bold",
    fontSize: 20,
    color: Colors.PRIMARY,
    marginTop: 22,
    marginBottom: 12,
  },
  labelSpaced: { marginTop: 28 },
  count: { fontFamily: "outfit", color: Colors.GRAY },
  list: { gap: 12 },
});
