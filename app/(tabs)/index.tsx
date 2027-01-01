import { styled } from "nativewind";
import { FlatList, Image, Pressable, Text, View } from "react-native";
import { SafeAreaView as RNSafeAreaView } from "react-native-safe-area-context";
import {
  HOME_BALANCE,
  HOME_USER,
  UPCOMING_SUBSCRIPTIONS,
} from "@/constants/data";
import { icons } from "@/constants/icons";
import { formatCurrency } from "@/lib/utils";
import dayjs from "dayjs";
import ListHeading from "@/components/ListHeading";
import UpcomingSubscriptionCard from "@/components/UpcomingSubscriptionCard";
import SubscriptionCard from "@/components/SubscriptionCard";
import { useState } from "react";
import { router } from "expo-router";
import { useUser } from "@clerk/expo";
import DefaultAvatar from "@/assets/images/default-user.svg";
import { usePostHog } from "posthog-react-native";
import CreateSubscriptionModal from "@/components/CreateSubscriptionModal";
import { useSubscriptions } from "@/contexts/SubscriptionsContext";

const SafeAreaView = styled(RNSafeAreaView);

function HomeListHeader({
  onAddSubscription,
}: {
  onAddSubscription: () => void;
}) {
  const { user } = useUser();
  const posthog = usePostHog();

  const navigateToSubscriptions = (section: string) => {
    posthog?.capture("view_all_subscriptions_clicked", { section });
    router.push("/(tabs)/subscriptions");
  };
  const displayName =
    user?.firstName ??
    user?.username ??
    user?.primaryEmailAddress?.emailAddress ??
    HOME_USER.name;

  return (
    <>
      <View className="home-header">
        <View className="home-user">
          {user?.hasImage && user?.imageUrl ? (
            <Image
              source={{ uri: user.imageUrl }}
              style={{ width: 40, height: 40, borderRadius: 20 }}
            />
          ) : (
            <DefaultAvatar width={40} height={40} />
          )}
          <Text className="home-user-name">{displayName}</Text>
        </View>

        <Pressable
          onPress={onAddSubscription}
          accessibilityRole="button"
          accessibilityLabel="Add subscription"
          hitSlop={8}
        >
          <Image source={icons.add} className="home-add-icon" />
        </Pressable>
      </View>

      <View className="home-balance-card">
        <Text className="home-balance-label">Balance</Text>
        <View className="home-balance-row">
          <Text className="home-balance-amount">
            {formatCurrency(HOME_BALANCE.amount)}
          </Text>
          <Text className="home-balance-date">
            {dayjs(HOME_BALANCE.nextRenewalDate).format("MM/DD")}
          </Text>
        </View>
      </View>

      <View className="mb-5">
        <ListHeading
          title="Upcoming Subscriptions"
          onPress={() => navigateToSubscriptions("upcoming")}
        />
        <FlatList
          data={UPCOMING_SUBSCRIPTIONS}
          renderItem={({ item }) => <UpcomingSubscriptionCard {...item} />}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          ListEmptyComponent={() => (
            <Text className="home-empty-state">No upcoming subscriptions</Text>
          )}
        />
      </View>

      <ListHeading
        title="All Subscriptions"
        onPress={() => navigateToSubscriptions("all")}
      />
    </>
  );
}

export default function App() {
  const { subscriptions, addSubscription } = useSubscriptions();
  const [expandedSubscriptionId, setExpandedSubscriptionId] = useState<
    string | null
  >(null);
  const [isCreateModalVisible, setIsCreateModalVisible] = useState(false);
  const posthog = usePostHog();

  return (
    <SafeAreaView className="bg-background flex-1 p-5">
      <FlatList
        ListHeaderComponent={
          <HomeListHeader
            onAddSubscription={() => setIsCreateModalVisible(true)}
          />
        }
        className="flex-1"
        data={subscriptions}
        renderItem={({ item }) => (
          <SubscriptionCard
            {...item}
            expanded={expandedSubscriptionId === item.id}
            onPress={() => {
              if (expandedSubscriptionId !== item.id) {
                posthog?.capture("subscription_expanded", {
                  subscription_id: item.id,
                  subscription_name: item.name,
                  category: item.category ?? null,
                  billing: item.billing,
                  price: item.price,
                  currency: item.currency ?? null,
                  status: item.status ?? null,
                });
              }
              setExpandedSubscriptionId(
                expandedSubscriptionId === item.id ? null : item.id,
              );
            }}
          />
        )}
        keyExtractor={(item) => item.id}
        extraData={expandedSubscriptionId}
        ItemSeparatorComponent={() => <View className="h-4" />}
        showsVerticalScrollIndicator={false}
        contentContainerClassName="pb-32"
        ListEmptyComponent={() => (
          <Text className="home-empty-state">No subscriptions</Text>
        )}
      />
      <CreateSubscriptionModal
        visible={isCreateModalVisible}
        onClose={() => setIsCreateModalVisible(false)}
        onCreate={addSubscription}
      />
    </SafeAreaView>
  );
}
