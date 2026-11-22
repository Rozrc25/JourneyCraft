import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import { Platform } from "react-native";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { AI_PROMPT } from "../constants/Options";
import { chatSession } from "../configs/AiModal";
import { auth, db } from "../configs/FirebaseConfig";

/**
 * Runs AI trip generation at app level, so it keeps going when the user leaves the
 * "building your trip" screen. Screens read `status` to show progress.
 *
 * status: "idle" | "generating" | "success" | "error"
 */
const TripGenerationContext = createContext(null);

// --- Local notifications -----------------------------------------------------
// Loaded lazily and defensively: if notifications are unavailable or the user
// declines permission, generation still works and the in-app banner still shows.
let notificationsPromise;
let channelReady = false;
function getNotifications() {
  if (!notificationsPromise) {
    notificationsPromise = (async () => {
      try {
        const Notifications = require("expo-notifications");
        Notifications.setNotificationHandler({
          handleNotification: async () => ({
            shouldShowBanner: true,
            shouldShowList: true,
            shouldPlaySound: false,
            shouldSetBadge: false,
          }),
        });
        if (Platform.OS === "android") {
          // Optional: some Expo Go builds reject channel creation. Without a channel
          // we fall back to the default one, so never let this block notifications.
          try {
            await Notifications.setNotificationChannelAsync("trips", {
              name: "Trip generation",
              importance: Notifications.AndroidImportance.DEFAULT,
            });
            channelReady = true;
          } catch (e) {
            console.warn("Notification channel unavailable:", e?.message);
          }
        }
        const current = await Notifications.getPermissionsAsync();
        let granted = current.status === "granted";
        if (!granted) {
          granted = (await Notifications.requestPermissionsAsync()).status === "granted";
        }
        return granted ? Notifications : null;
      } catch (e) {
        console.warn("Notifications unavailable:", e?.message);
        return null;
      }
    })();
  }
  return notificationsPromise;
}

async function notify(title, body) {
  try {
    const Notifications = await getNotifications();
    if (!Notifications) return;
    await Notifications.scheduleNotificationAsync({
      content: { title, body },
      trigger: Platform.OS === "android" && channelReady ? { channelId: "trips" } : null,
    });
  } catch (e) {
    console.warn("Could not show notification:", e?.message);
  }
}

// --- Provider ----------------------------------------------------------------
export function TripGenerationProvider({ children }) {
  const [state, setState] = useState({
    status: "idle",
    destination: null,
    error: null,
  });
  const runRef = useRef(null); // promise of the in-flight generation, if any
  const lastTripRef = useRef(null); // remembered so a failed run can be retried

  const run = useCallback(async (tripData) => {
    const destination = tripData?.locationInfo?.name ?? "your destination";
    setState({ status: "generating", destination, error: null });
    // Ask for notification permission up front, while the user is still engaged.
    getNotifications();

    try {
      const user = auth.currentUser;
      if (!user) throw new Error("You need to be signed in to build a trip.");

      const finalPrompt = AI_PROMPT.replace("{location}", tripData.locationInfo?.name)
        .replace("{totalDays}", tripData.totalNoOfDays)
        .replace("{totalNight}", tripData.totalNoOfDays - 1)
        .replace("{traveler}", tripData?.travelerCount?.title)
        .replace("{budget}", tripData.budget)
        .replace("{totalDays}", tripData.totalNoOfDays)
        .replace("{totalNight}", tripData.totalNoOfDays - 1);

      const result = await chatSession.sendMessage(finalPrompt);
      const tripResp = JSON.parse(result.response.text());

      const docId = Date.now().toString();
      await setDoc(doc(db, "UserTrips", docId), {
        userEmail: user.email,
        tripPlan: tripResp,
        tripData: JSON.stringify(tripData),
        docId,
        createdAt: serverTimestamp(),
      });

      setState({ status: "success", destination, error: null });
      notify("Your trip is ready ✈️", `Your ${destination} itinerary is ready to view.`);
      return "success";
    } catch (e) {
      console.error("Trip generation failed:", e);
      setState({
        status: "error",
        destination,
        error: "We couldn't build your trip. Please try again.",
      });
      notify("Trip generation failed", `We couldn't build your ${destination} trip.`);
      return "error";
    }
  }, []);

  // Starts a run, or joins the one already in flight. Resolves "success" | "error".
  const startGeneration = useCallback(
    (tripData) => {
      if (runRef.current) return runRef.current;
      lastTripRef.current = tripData;
      const promise = run(tripData).finally(() => {
        runRef.current = null;
      });
      runRef.current = promise;
      return promise;
    },
    [run],
  );

  const retry = useCallback(() => {
    if (lastTripRef.current) return startGeneration(lastTripRef.current);
    return Promise.resolve("error");
  }, [startGeneration]);

  // Clears a finished (success/error) banner. Never interrupts a running generation.
  const dismiss = useCallback(() => {
    setState((s) =>
      s.status === "generating" ? s : { status: "idle", destination: null, error: null },
    );
  }, []);

  const value = useMemo(
    () => ({ ...state, startGeneration, retry, dismiss }),
    [state, startGeneration, retry, dismiss],
  );

  return (
    <TripGenerationContext.Provider value={value}>
      {children}
    </TripGenerationContext.Provider>
  );
}

export function useTripGeneration() {
  const ctx = useContext(TripGenerationContext);
  if (!ctx) {
    throw new Error("useTripGeneration must be used inside TripGenerationProvider");
  }
  return ctx;
}
