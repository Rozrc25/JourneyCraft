import {
  View,
  Text,
  ScrollView,
  ImageBackground,
  TouchableOpacity,
  Share,
  StyleSheet,
} from "react-native";
import React, { useEffect, useMemo, useState } from "react";
import { useLocalSearchParams, useNavigation, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Colors } from "../../constants/Colors";
import { parseTrip } from "../../utils/tripHelpers";
import { normalizePlan, buildShareText } from "../../utils/tripPlan";
import ItineraryTab from "../../components/TripDetails/ItineraryTab";
import HotelsTab from "../../components/TripDetails/HotelsTab";
import FlightsTab from "../../components/TripDetails/FlightsTab";

const CHIP = {
  upcoming: { bg: "#ffffff", text: "#111" },
  live: { bg: "#1e8e3e", text: "#fff" },
  past: { bg: "rgba(255,255,255,0.85)", text: "#555" },
};

export default function TripDetails() {
  const navigation = useNavigation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { trip } = useLocalSearchParams();
  const [tab, setTab] = useState("itinerary");

  // The hero image runs under the status bar, so we draw our own back button.
  useEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, []);

  const data = useMemo(() => {
    try {
      const raw = JSON.parse(trip);
      return { info: parseTrip(raw), plan: normalizePlan(raw.tripPlan) };
    } catch (error) {
      console.error("Error parsing trip data:", error);
      return null;
    }
  }, [trip]);

  if (!data) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>We couldn't open this trip.</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.errorButton}>
          <Text style={styles.errorButtonText}>Go back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const { info, plan } = data;
  const area = info.name; // appended to place searches so "Museum" finds the right city
  const chip = CHIP[info.status.kind];

  const tabs = [
    { id: "itinerary", label: "Itinerary", count: plan.days.length },
    { id: "hotels", label: "Hotels", count: plan.hotels.length },
    { id: "flights", label: "Flights", count: plan.flights.length },
  ];

  const onShare = () => {
    Share.share({
      title: `Trip to ${info.name}`,
      message: buildShareText(info, plan),
    }).catch(() => {});
  };

  return (
    <View style={styles.root}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        stickyHeaderIndices={[2]}
        contentContainerStyle={styles.scrollContent}
      >
        {/* 0: hero */}
        <ImageBackground
          source={info.photoUri ? { uri: info.photoUri } : undefined}
          style={styles.hero}
        >
          {!info.photoUri && <Text style={styles.heroEmoji}>🌍</Text>}
          <View style={styles.heroShade} />
          <View style={styles.heroText}>
            {info.status.label ? (
              <View style={[styles.statusChip, { backgroundColor: chip?.bg }]}>
                <Text style={[styles.statusText, { color: chip?.text }]}>{info.status.label}</Text>
              </View>
            ) : null}
            <Text style={styles.heroName} numberOfLines={3}>
              {info.name}
            </Text>
            <Text style={styles.heroMeta}>{info.dateRange}</Text>
          </View>
        </ImageBackground>

        {/* 1: quick stats */}
        <View style={styles.summary}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{info.days ?? "—"}</Text>
            <Text style={styles.statLabel}>days</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statValue}>{info.travelerIcon ?? "👥"}</Text>
            <Text style={styles.statLabel} numberOfLines={1}>
              {info.traveler ?? "Travelers"}
            </Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statValue}>💰</Text>
            <Text style={styles.statLabel} numberOfLines={1}>
              {info.budget ?? "Budget"}
            </Text>
          </View>
        </View>

        {/* 2: tabs (sticky) */}
        {/* ScrollView moves a sticky child's own style onto its wrapper and gives the child
            a plain fill style, so the row layout lives on an inner View, not this one. */}
        <View style={styles.tabBar}>
          <View style={styles.tabRow}>
            {tabs.map((t) => {
              const active = tab === t.id;
              return (
                <TouchableOpacity
                  key={t.id}
                  onPress={() => setTab(t.id)}
                  style={[styles.tab, active && styles.tabActive]}
                >
                  <Text style={[styles.tabText, active && styles.tabTextActive]}>
                    {t.label}
                    {t.count ? `  ${t.count}` : ""}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* 3: content */}
        <View style={styles.content}>
          {tab === "itinerary" && <ItineraryTab days={plan.days} area={area} />}
          {tab === "hotels" && <HotelsTab hotels={plan.hotels} area={area} />}
          {tab === "flights" && <FlightsTab flights={plan.flights} tripStart={info.start} tripEnd={info.end} />}
        </View>
      </ScrollView>

      <TouchableOpacity
        onPress={() => router.back()}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        style={[styles.roundButton, { top: insets.top + 8, left: 16 }]}
        accessibilityLabel="Go back"
      >
        <Ionicons name="arrow-back" size={22} color={Colors.PRIMARY} />
      </TouchableOpacity>
      <TouchableOpacity
        onPress={onShare}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        style={[styles.roundButton, { top: insets.top + 8, right: 16 }]}
        accessibilityLabel="Share trip"
      >
        <Ionicons name="share-outline" size={21} color={Colors.PRIMARY} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.WHITE },
  scrollContent: { paddingBottom: 50 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", padding: 30, backgroundColor: Colors.WHITE },
  errorText: { fontFamily: "outfit-Medium", fontSize: 16, color: Colors.PRIMARY },
  errorButton: { marginTop: 16, backgroundColor: Colors.PRIMARY, paddingHorizontal: 22, paddingVertical: 12, borderRadius: 14 },
  errorButtonText: { fontFamily: "outfit-Bold", color: Colors.WHITE },

  hero: { height: 340, backgroundColor: "#222", justifyContent: "flex-end" },
  heroEmoji: { position: "absolute", alignSelf: "center", top: 120, fontSize: 70 },
  heroShade: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.3)" },
  heroText: { padding: 20, paddingBottom: 44, gap: 6 },
  statusChip: { alignSelf: "flex-start", paddingHorizontal: 12, paddingVertical: 5, borderRadius: 12 },
  statusText: { fontFamily: "outfit-Bold", fontSize: 12 },
  heroName: { fontFamily: "outfit-Bold", fontSize: 30, color: "#fff" },
  heroMeta: { fontFamily: "outfit-Medium", fontSize: 15, color: "rgba(255,255,255,0.92)" },

  summary: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.WHITE,
    marginTop: -28,
    marginHorizontal: 20,
    borderRadius: 20,
    paddingVertical: 14,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  stat: { flex: 1, alignItems: "center", paddingHorizontal: 6 },
  statValue: { fontFamily: "outfit-Bold", fontSize: 22, color: Colors.PRIMARY },
  statLabel: { fontFamily: "outfit", fontSize: 12, color: Colors.GRAY, marginTop: 2 },
  statDivider: { width: 1, height: 30, backgroundColor: "#e5e5e5" },

  tabBar: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 12,
    backgroundColor: Colors.WHITE,
  },
  tabRow: { flexDirection: "row", gap: 8 },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 18,
    backgroundColor: Colors.LIGHT_GRAY,
  },
  tabActive: { backgroundColor: Colors.PRIMARY },
  tabText: { fontFamily: "outfit-Medium", fontSize: 14, color: "#333" },
  tabTextActive: { color: Colors.WHITE },

  content: { paddingHorizontal: 20, paddingTop: 6 },

  roundButton: {
    position: "absolute",
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.WHITE,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
});
