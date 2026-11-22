import {
  View,
  Text,
  ActivityIndicator,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import React, { useCallback, useContext, useEffect, useMemo, useState } from "react";
import SuggestedTrips from "../../components/MyTrips/SuggestedTrips";
import { CreateTripContext } from "../../context/CreateTripContext";
import { Colors } from "../../constants/Colors";
import Ionicons from "@expo/vector-icons/Ionicons";
import StartNewTripCard from "../../components/MyTrips/StartNewTripCard";
import { auth, db } from "./../../configs/FirebaseConfig";
import { collection, getDocs, query, where } from "firebase/firestore";
import UserTripList from "../../components/MyTrips/UserTripList";
import GenerationBanner from "../../components/MyTrips/GenerationBanner";
import { useTripGeneration } from "../../context/TripGenerationContext";
import { sortTrips } from "../../utils/tripHelpers";
import { useRouter } from "expo-router";

function greetingName(user) {
  const raw = user?.displayName || user?.email?.split("@")[0] || "";
  return raw ? raw.charAt(0).toUpperCase() + raw.slice(1) : "there";
}

export default function Mytrip() {
  const [userTrips, setUserTrips] = useState([]);
  const user = auth.currentUser;
  const [loading, setLoading] = useState(true); // first load only
  const [refreshing, setRefreshing] = useState(false); // pull-to-refresh
  const [error, setError] = useState(null);
  const router = useRouter();
  const { status } = useTripGeneration();
  const { setTripData } = useContext(CreateTripContext);

  const loadTrips = useCallback(
    async ({ pull = false } = {}) => {
      if (!user) return;
      pull ? setRefreshing(true) : setLoading(true);
      setError(null);
      try {
        const q = query(collection(db, "UserTrips"), where("userEmail", "==", user.email));
        const snapshot = await getDocs(q);
        setUserTrips(snapshot.docs.map((d) => d.data()));
      } catch (e) {
        console.error("Failed to load trips:", e);
        setError("Couldn't load your trips. Pull down to try again.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [user],
  );

  // Load on mount, and again whenever a background generation finishes.
  useEffect(() => {
    loadTrips();
  }, [loadTrips, status === "success"]);

  const trips = useMemo(() => sortTrips(userTrips), [userTrips]);
  const totalDays = trips.reduce((sum, t) => sum + (Number(t.days) || 0), 0);

  // Starts the normal create-trip flow with the suggested destination already chosen,
  // so the user only picks travelers, dates and budget.
  const handlePickSuggestion = (s) => {
    setTripData({
      locationInfo: {
        name: s.destination,
        coordinates: s.coordinates,
        photoRef: s.photoRef,
      },
    });
    router.push("/create-trip/select-Traveler");
  };

  // Drops a trip from the list right after it's deleted from Firestore.
  const handleDeleted = (docId) =>
    setUserTrips((prev) => prev.filter((t) => t.docId !== docId));

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadTrips({ pull: true })}
            tintColor={Colors.PRIMARY}
            colors={[Colors.PRIMARY]}
          />
        }
      >
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={styles.greeting}>Hi, {greetingName(user)} 👋</Text>
            <Text style={styles.title}>Where to next?</Text>
          </View>
          <TouchableOpacity
            onPress={() => router.push("/create-trip/search-place")}
            style={styles.newButton}
            accessibilityLabel="Plan a new trip"
          >
            <Ionicons name="add" size={20} color={Colors.WHITE} />
            <Text style={styles.newButtonText}>New trip</Text>
          </TouchableOpacity>
        </View>

        {trips.length > 0 && (
          <View style={styles.stats}>
            <View style={styles.stat}>
              <Text style={styles.statNumber}>{trips.length}</Text>
              <Text style={styles.statLabel}>{trips.length === 1 ? "trip" : "trips"}</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.stat}>
              <Text style={styles.statNumber}>{totalDays}</Text>
              <Text style={styles.statLabel}>days planned</Text>
            </View>
          </View>
        )}

        <GenerationBanner />

        {loading ? (
          <ActivityIndicator size="large" color={Colors.PRIMARY} style={styles.loader} />
        ) : error ? (
          <Text style={styles.error}>{error}</Text>
        ) : trips.length === 0 ? (
          <StartNewTripCard />
        ) : (
          <UserTripList
            trips={trips}
            onDelete={handleDeleted}
            afterFeatured={
              <SuggestedTrips
                trips={trips}
                userKey={user?.uid}
                onPick={handlePickSuggestion}
              />
            }
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.WHITE },
  content: { paddingHorizontal: 22, paddingTop: 14, paddingBottom: 40 },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
  },
  headerText: { flex: 1 },
  greeting: { fontFamily: "outfit", fontSize: 16, color: Colors.GRAY },
  title: { fontFamily: "outfit-Bold", fontSize: 32, color: Colors.PRIMARY, marginTop: 2 },
  newButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Colors.PRIMARY,
    paddingVertical: 10,
    paddingLeft: 12,
    paddingRight: 16,
    borderRadius: 20,
    marginTop: 6,
  },
  newButtonText: { fontFamily: "outfit-Bold", fontSize: 14, color: Colors.WHITE },
  stats: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.LIGHT_GRAY,
    borderRadius: 16,
    paddingVertical: 12,
    marginTop: 18,
  },
  stat: { flex: 1, alignItems: "center" },
  statNumber: { fontFamily: "outfit-Bold", fontSize: 22, color: Colors.PRIMARY },
  statLabel: { fontFamily: "outfit", fontSize: 13, color: Colors.GRAY },
  statDivider: { width: 1, height: 28, backgroundColor: "#ddd" },
  loader: { marginTop: 50 },
  error: {
    fontFamily: "outfit",
    fontSize: 15,
    color: "#b00020",
    textAlign: "center",
    marginTop: 40,
  },
});
