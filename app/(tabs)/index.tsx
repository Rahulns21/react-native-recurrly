import { Link } from "expo-router";
import { Pressable, Text } from "react-native";
import { styled } from "nativewind";
import { SafeAreaView as RNSafeAreaView } from "react-native-safe-area-context";

const SafeAreaView = styled(RNSafeAreaView);

export default function App() {
  return (
    <SafeAreaView className="flex-1 bg-background p-5">
      <Text className="text-5xl font-sans-extrabold text-primary">
        Home
      </Text>
      <Link
        href="/onboarding"
        className="bg-primary mt-4 font-sans-bold rounded p-4 text-white"
      >
        Go to Onboarding
      </Link>
      <Link href="/(auth)/sign-in" asChild>
        <Pressable className="mt-4 font-sans-bold rounded bg-blue-500 p-4">
          <Text className="font-semibold text-white">Login</Text>
        </Pressable>
      </Link>
      <Link href={"/(auth)/sign-up"} asChild>
        <Pressable className="mt-4 font-sans-bold rounded bg-blue-500 p-4">
          <Text className="font-semibold text-white">Sign Up</Text>
        </Pressable>
      </Link>
    </SafeAreaView>
  );
}
