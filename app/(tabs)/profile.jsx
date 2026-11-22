import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
  Alert,
  Linking,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import React, { useCallback, useState } from "react";
import { auth, db } from "../../configs/FirebaseConfig";
import { signOut } from "firebase/auth";
import { collection, getDocs, query, where } from "firebase/firestore";
import { useFocusEffect, useRouter } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import moment from "moment";
import { Colors } from "../../constants/Colors";
import { parseTrip } from "../../utils/tripHelpers";

const AVATAR_COLORS = ["#1e8e3e", "#1a73e8", "#e8710a", "#9334e6", "#d93025", "#12857a"];

const titleCase = (s) =>
  s.replace(/[._-]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()).trim();

/** Stats shown on the profile, derived from the user's saved trips. */
function computeStats(trips) {
  const parsed = trips.map(parseTrip);
  const destinations = new Set(parsed.map((p) => p.name.toLowerCase()));
  return {
    total: parsed.length,
    upcoming: parsed.filter((p) => p.status.kind === "upcoming" || p.status.kind === "live").length,
    destinations: destinations.size,
    days: parsed.reduce((sum, p) => sum + (Number(p.days) || 0), 0),
  };
}

const Stat = ({ value, label }) => (
  <View style={styles.stat}>
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

const Row = ({ icon, label, value, onPress, danger }) => (
  <TouchableOpacity
    activeOpacity={onPress ? 0.7 : 1}
    onPress={onPress}
    style={styles.row}
    disabled={!onPress}
  >
    <View style={[styles.rowIcon, danger && styles.rowIconDanger]}>
      <Ionicons name={icon} size={18} color={danger ? "#d93025" : Colors.PRIMARY} />
    </View>
    <View style={styles.rowBody}>
      <Text style={[styles.rowLabel, danger && styles.rowLabelDanger]}>{label}</Text>
      {value ? (
        <Text style={styles.rowValue} numberOfLines={1}>
          {value}
        </Text>
      ) : null}
    </View>
    {onPress ? <Ionicons name="chevron-forward" size={18} color="#bbb" /> : null}
  </TouchableOpacity>
);

export default function Profile() {
  const router = useRouter();
  const user = auth.currentUser;
  const email = user?.email ?? "";
  const name = user?.displayName || titleCase(email.split("@")[0] || "Traveler");
  const initial = (name[0] || "T").toUpperCase();
  const avatarColor = AVATAR_COLORS[(email.charCodeAt(0) || 0) % AVATAR_COLORS.length];
  const memberSince = user?.metadata?.creationTime
    ? moment(user.metadata.creationTime).format("MMMM YYYY")
    : null;

  const [stats, setStats] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const loadStats = useCallback(async () => {
    if (!email) return;
    try {
      const q = query(collection(db, "UserTrips"), where("userEmail", "==", email));
      const snapshot = await getDocs(q);
      setStats(computeStats(snapshot.docs.map((d) => d.data())));
    } catch (error) {
      console.log("Could not load profile stats:", error);
      setStats((prev) => prev ?? computeStats([]));
    }
  }, [email]);

  // Refresh whenever the tab is shown, so a new or deleted trip is reflected.
  useFocusEffect(
    useCallback(() => {
      loadStats();
    }, [loadStats])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadStats();
    setRefreshing(false);
  };

  const doSignOut = () => {
    signOut(auth)
      .then(() => router.replace("auth/Sign-in"))
      .catch((error) => {
        console.log(error);
        Alert.alert("Error", "We couldn't sign you out. Please try again.");
      });
  };

  const handleSignOut = () => {
    Alert.alert("Sign out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      { text: "Sign out", style: "destructive", onPress: doSignOut },
    ]);
  };

  const s = stats ?? { total: "–", upcoming: "–", destinations: "–", days: "–" };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <Text style={styles.title}>Profile</Text>

        <View style={styles.identity}>
          <View style={[styles.avatar, { backgroundColor: avatarColor }]}>
            <Text style={styles.avatarText}>{initial}</Text>
          </View>
          <Text style={styles.name} numberOfLines={1}>
            {name}
          </Text>
          <Text style={styles.email} numberOfLines={1}>
            {email}
          </Text>
          {memberSince ? <Text style={styles.member}>Traveling with us since {memberSince}</Text> : null}
        </View>

        <View style={styles.statsCard}>
          <Stat value={s.total} label="Trips" />
          <View style={styles.divider} />
          <Stat value={s.upcoming} label="Upcoming" />
          <View style={styles.divider} />
          <Stat value={s.destinations} label="Places" />
          <View style={styles.divider} />
          <Stat value={s.days} label="Days" />
        </View>

        <Text style={styles.sectionTitle}>Trips</Text>
        <View style={styles.section}>
          <Row icon="airplane-outline" label="My trips" onPress={() => router.navigate("/mytrip")} />
          <View style={styles.rowDivider} />
          <Row
            icon="add-circle-outline"
            label="Plan a new trip"
            onPress={() => router.push("/create-trip/search-place")}
          />
          <View style={styles.rowDivider} />
          <Row icon="compass-outline" label="Discover nearby" onPress={() => router.navigate("/discover")} />
        </View>

        <Text style={styles.sectionTitle}>Account</Text>
        <View style={styles.section}>
          <Row icon="mail-outline" label="Email" value={email} />
          <View style={styles.rowDivider} />
          <Row
            icon="help-circle-outline"
            label="Help & feedback"
            onPress={() =>
              Linking.openURL("mailto:support@journeycraft.app?subject=JourneyCraft%20feedback").catch(() =>
                Alert.alert("No mail app", "Please email support@journeycraft.app")
              )
            }
          />
          <View style={styles.rowDivider} />
          <Row icon="log-out-outline" label="Sign out" danger onPress={handleSignOut} />
        </View>

        <Text style={styles.footer}>JourneyCraft · Plans are AI suggestions, double-check before you go.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.WHITE },
  content: { paddingHorizontal: 22, paddingTop: 15, paddingBottom: 40 },
  title: { fontFamily: "outfit-Bold", fontSize: 32, color: Colors.PRIMARY },

  identity: { alignItems: "center", marginTop: 18, marginBottom: 22 },
  avatar: {
    width: 92,
    height: 92,
    borderRadius: 46,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  avatarText: { fontFamily: "outfit-Bold", fontSize: 40, color: "#fff" },
  name: { fontFamily: "outfit-Bold", fontSize: 22, color: Colors.PRIMARY, maxWidth: "90%" },
  email: { fontFamily: "outfit", fontSize: 14, color: Colors.GRAY, marginTop: 2, maxWidth: "90%" },
  member: { fontFamily: "outfit", fontSize: 12, color: Colors.GRAY, marginTop: 8 },

  statsCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.WHITE,
    borderRadius: 20,
    paddingVertical: 16,
    borderWidth: 1,
    borderColor: "#eee",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  stat: { flex: 1, alignItems: "center" },
  statValue: { fontFamily: "outfit-Bold", fontSize: 22, color: Colors.PRIMARY },
  statLabel: { fontFamily: "outfit", fontSize: 12, color: Colors.GRAY, marginTop: 2 },
  divider: { width: 1, height: 28, backgroundColor: "#e8e8e8" },

  sectionTitle: {
    fontFamily: "outfit-Medium",
    fontSize: 13,
    color: Colors.GRAY,
    marginTop: 26,
    marginBottom: 8,
    marginLeft: 4,
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  section: {
    backgroundColor: Colors.WHITE,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#eee",
    overflow: "hidden",
  },
  row: { flexDirection: "row", alignItems: "center", paddingHorizontal: 14, paddingVertical: 13, gap: 12 },
  rowIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Colors.LIGHT_GRAY,
    alignItems: "center",
    justifyContent: "center",
  },
  rowIconDanger: { backgroundColor: "#fdecea" },
  rowBody: { flex: 1 },
  rowLabel: { fontFamily: "outfit-Medium", fontSize: 15, color: Colors.PRIMARY },
  rowLabelDanger: { color: "#d93025" },
  rowValue: { fontFamily: "outfit", fontSize: 13, color: Colors.GRAY, marginTop: 1 },
  rowDivider: { height: 1, backgroundColor: "#f0f0f0", marginLeft: 60 },

  footer: {
    fontFamily: "outfit",
    fontSize: 12,
    color: Colors.GRAY,
    textAlign: "center",
    marginTop: 28,
  },
});
