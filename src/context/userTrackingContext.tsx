"use client";

import { initializeUser } from "@/actions/tracking/userTrackingActions";
import { ActivityTracker, getDayOfWeek, getDeviceInfo, getLocationData, getTimeOfDay } from "@/utils/clinetDataCollector";
import { getVisitorId } from "@/utils/fingerprint";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useRef,
  ReactNode,
} from "react";

interface UserTrackingContextType {
  visitorId: string | null;
  uniqueUserId: string | null;
  sessionId: string | null;
  isLoading: boolean;
  isInitialized: boolean;
  error: string | null;
  activityTracker: ActivityTracker | null;
}

const UserTrackingContext = createContext<UserTrackingContextType | undefined>(
  undefined
);

export function UserTrackingProvider({ children }: { children: ReactNode }) {
  const [visitorId, setVisitorId] = useState<string | null>(null);
  const [uniqueUserId, setUniqueUserId] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isInitialized, setIsInitialized] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const activityTrackerRef = useRef<ActivityTracker | null>(null);

  useEffect(() => {
    async function setupTracking() {
      try {
        setIsLoading(true);
        setError(null);

        // Initialize activity tracker
        activityTrackerRef.current = new ActivityTracker();

        // Get browser fingerprint
        const fpId = await getVisitorId();
        
        if (!fpId) {
          throw new Error("Failed to get visitor ID");
        }

        setVisitorId(fpId);

        // Collect device information using clientDataCollector
        const deviceInfo = getDeviceInfo();

        if (!deviceInfo) {
          throw new Error("Failed to collect device information");
        }

        // Collect location data using clientDataCollector
        const locationData = await getLocationData();

        // Add time and day preferences
        const behaviorData = {
          timeOfDay: getTimeOfDay(),
          dayOfWeek: getDayOfWeek(),
        };

        // Initialize user in backend with all collected data
        const result = await initializeUser(
          fpId,
          deviceInfo,
          locationData || {}
        );

        if (result.success && result.data) {
          setUniqueUserId(result.data.uniqueUserId);
          setSessionId(result.data.sessionId);
          setIsInitialized(true);

          console.log("✅ User tracking initialized:", {
            uniqueUserId: result.data.uniqueUserId,
            sessionId: result.data.sessionId,
            timeOfDay: behaviorData.timeOfDay,
            dayOfWeek: behaviorData.dayOfWeek,
          });
        } else {
          throw new Error(result.error || "Failed to initialize user");
        }
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Unknown error occurred";
        console.error("User tracking setup error:", errorMessage);
        setError(errorMessage);
      } finally {
        setIsLoading(false);
      }
    }

    setupTracking();

    // Send session data when user leaves or tab closes
    const handleBeforeUnload = () => {
      if (activityTrackerRef.current && uniqueUserId) {
        const sessionData = activityTrackerRef.current.getSessionData();
        
        // Use sendBeacon for reliable data sending during page unload
        navigator.sendBeacon(
          "/api/tracking/session-end",
          JSON.stringify({
            uniqueUserId,
            sessionId,
            ...sessionData,
          })
        );
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, []);

  return (
    <UserTrackingContext.Provider
      value={{ 
        visitorId, 
        uniqueUserId,
        sessionId,
        isLoading, 
        isInitialized,
        error,
        activityTracker: activityTrackerRef.current,
      }}
    >
      {children}
    </UserTrackingContext.Provider>
  );
}

export function useUserTracking(): UserTrackingContextType {
  const context = useContext(UserTrackingContext);
  
  if (context === undefined) {
    throw new Error("useUserTracking must be used within UserTrackingProvider");
  }
  
  return context;
}