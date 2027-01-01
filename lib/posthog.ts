import PostHog from "posthog-react-native";
import Constants from "expo-constants";

// Read the project token optionally from app.config.js extras; never construct PostHog
// with a placeholder token when POSTHOG_PROJECT_TOKEN is unset.
const rawProjectToken = Constants.expoConfig?.extra?.posthogProjectToken as
  string | undefined;
const token = rawProjectToken?.trim() || undefined;
const rawHost = Constants.expoConfig?.extra?.posthogHost as string | undefined;
const host = rawHost?.trim() || "https://us.i.posthog.com";

if (!token && __DEV__) {
  console.error(
    "POSTHOG_PROJECT_TOKEN variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once POSTHOG_PROJECT_TOKEN is configured",
  );
}

/**
 * PostHog client instance. `null` when POSTHOG_PROJECT_TOKEN is unset, so call sites use `posthog?.`.
 *
 * @see https://posthog.com/docs/libraries/react-native
 */
export const posthog: PostHog | null = token
  ? new PostHog(token, {
      host,
      captureAppLifecycleEvents: true,
      // SDK-native log capture: only lines emitted via posthog.logger are exported (console output is not).
      logs: {
        serviceName: "recurrly",
        environment: __DEV__ ? "development" : "production",
        serviceVersion: Constants.expoConfig?.version,
      },
      // Global exception autocapture: uncaught JS errors and unhandled promise rejections.
      errorTracking: {
        autocapture: {
          uncaughtExceptions: true,
          unhandledRejections: true,
          console: ["error", "warn"],
        },
      },
    })
  : null;

if (posthog && __DEV__) {
  posthog.debug(true);
}
