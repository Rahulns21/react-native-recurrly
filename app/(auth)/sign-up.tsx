import { View, Text, Pressable } from "react-native";
import React from "react";
import { Link } from "expo-router";

const SignUp = () => {
  return (
    <View className="flex-1 items-center justify-center">
      <Text>SignUp</Text>
      <Link href={"/(auth)/sign-in"} asChild>
        <Pressable className="mt-4 rounded bg-blue-500 p-4">
          <Text className="font-semibold text-white">Login</Text>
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

export default SignUp;
