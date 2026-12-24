import { View, Text, Pressable } from "react-native";
import React from "react";
import { Link } from "expo-router";

const SignIn = () => {
  return (
    <View className="flex-1 items-center justify-center">
      <Text>SignIn</Text>
      <Link href={"/(auth)/sign-up"} asChild>
        <Pressable className="mt-4 rounded bg-blue-500 p-4">
          <Text className="font-semibold text-white">Sign Up</Text>
        </Pressable>
      </Link>
      <Link href={"/"} asChild>
        <Pressable className="mt-4 rounded bg-blue-500 p-4">
          <Text className="font-semibold text-white">Home</Text>
        </Pressable>
      </Link>
    </View>
  );
};

export default SignIn;
