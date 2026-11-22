import { Alert } from "react-native";
import moment from "moment";
import { deleteDoc, doc } from "firebase/firestore";
import { db } from "../configs/FirebaseConfig";

/** Turns a saved Firestore trip into display-ready fields. */
export function parseTrip(trip) {
  let data = {};
  try {
    data = JSON.parse(trip.tripData);
  } catch {
    // A malformed document should not crash the whole list.
  }

  const start = data.startDate ? moment.utc(data.startDate) : null;
  const end = data.endDate ? moment.utc(data.endDate) : null;
  const today = moment().startOf("day");

  let status = { label: "", kind: "none" };
  if (start && end) {
    const startsIn = start.clone().startOf("day").diff(today, "days");
    const endsIn = end.clone().startOf("day").diff(today, "days");
    if (endsIn < 0) status = { label: "Completed", kind: "past" };
    else if (startsIn < 0) status = { label: "Happening now", kind: "live" };
    else if (startsIn === 0) status = { label: "Starts today", kind: "live" };
    else if (startsIn === 1) status = { label: "Tomorrow", kind: "upcoming" };
    else status = { label: `In ${startsIn} days`, kind: "upcoming" };
  }

  const photoRef = data.locationInfo?.photoRef;
  return {
    docId: trip.docId,
    raw: trip,
    name: data.locationInfo?.name || "Unknown destination",
    photoUri: photoRef
      ? `https://maps.googleapis.com/maps/api/place/photo?maxwidth=800&photo_reference=${photoRef}&key=${process.env.EXPO_PUBLIC_GOOGLE_MAP_KEY}`
      : null,
    start,
    end,
    dateRange:
      start && end ? `${start.format("D MMM")} – ${end.format("D MMM YYYY")}` : "Dates not set",
    days: data.totalNoOfDays,
    traveler: data.travelerCount?.title,
    travelerIcon: data.travelerCount?.icon,
    budget: data.budget,
    status,
  };
}

/** Upcoming/ongoing trips first (soonest first), then past trips (most recent first). */
export function sortTrips(trips) {
  const rank = (p) => (p.status.kind === "past" ? 1 : 0);
  return trips
    .map(parseTrip)
    .sort((a, b) => {
      if (rank(a) !== rank(b)) return rank(a) - rank(b);
      const at = a.start ? a.start.valueOf() : 0;
      const bt = b.start ? b.start.valueOf() : 0;
      return rank(a) === 0 ? at - bt : bt - at;
    });
}

/**
 * Asks for confirmation, deletes the trip, then calls onDeleted(docId) so the
 * screen can drop it from its list. (Without that callback the document was deleted
 * but the list kept showing it.)
 */
export function confirmDeleteTrip(docId, name, onDeleted) {
  if (!docId) {
    Alert.alert("Error", "Unable to delete this trip: missing ID.");
    return;
  }
  Alert.alert("Delete trip", `Delete your trip to ${name}? This can't be undone.`, [
    { text: "Cancel", style: "cancel" },
    {
      text: "Delete",
      style: "destructive",
      onPress: async () => {
        try {
          await deleteDoc(doc(db, "UserTrips", docId));
          onDeleted?.(docId);
        } catch (error) {
          console.error("Error deleting trip:", error);
          Alert.alert("Error", "There was an error deleting the trip.");
        }
      },
    },
  ]);
}
