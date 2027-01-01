import { View, Text, Image, Pressable } from "react-native";
import React from "react";
import {
  formatCurrency,
  formatStatusLabel,
  formatSubscriptionDateTime,
} from "@/lib/utils";
import { clsx } from "clsx";
import { Path, Svg } from "react-native-svg";
import { getSubscriptionBrandIcon } from "@/lib/subscription-icons";

const SubscriptionCard = ({
  name,
  price,
  currency,
  icon,
  brandIconSlug,
  billing,
  color,
  category,
  plan,
  renewalDate,
  onPress,
  onDeletePress,
  expanded,
  paymentMethod,
  startDate,
  status,
}: SubscriptionCardProps) => {
  const brandIcon = brandIconSlug
    ? getSubscriptionBrandIcon(brandIconSlug)
    : undefined;

  return (
    <View
      className={clsx("sub-card", expanded ? "sub-card-expanded" : "bg-card")}
      style={!expanded && color ? { backgroundColor: color } : undefined}
    >
      <Pressable
        className="sub-head"
        onPress={onPress}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
      >
        <View className="sub-main">
          {brandIcon ? (
            <View className="sub-icon bg-card items-center justify-center">
              <Svg width={36} height={36} viewBox="0 0 24 24">
                <Path d={brandIcon.path} fill={`#${brandIcon.hex}`} />
              </Svg>
            </View>
          ) : (
            <Image source={icon} className="sub-icon" />
          )}
          <View className="sub-copy">
            <Text numberOfLines={1} className="sub-title">
              {name}
            </Text>
            <Text numberOfLines={1} ellipsizeMode="tail" className="sub-meta">
              {category?.trim() ||
                plan?.trim() ||
                (renewalDate ? formatSubscriptionDateTime(renewalDate) : "")}
            </Text>
          </View>
        </View>

        <View className="sub-price-box">
          <Text className="sub-price">{formatCurrency(price, currency)}</Text>
          <Text className="sub-billing">{billing}</Text>
        </View>
      </Pressable>

      {expanded && (
        <View className="sub-body">
          <View className="sub-details">
            <View className="sub-row">
              <View className="sub-row-copy">
                <Text className="sub-label">Payment:</Text>
                <Text
                  className="sub-value"
                  numberOfLines={1}
                  ellipsizeMode="tail"
                >
                  {paymentMethod?.trim()}
                </Text>
              </View>
            </View>

            <View className="sub-row">
              <View className="sub-row-copy">
                <Text className="sub-label">Started:</Text>
                <Text
                  className="sub-value"
                  numberOfLines={1}
                  ellipsizeMode="tail"
                >
                  {startDate ? formatSubscriptionDateTime(startDate) : ""}
                </Text>
              </View>
            </View>

            <View className="sub-row">
              <View className="sub-row-copy">
                <Text className="sub-label">Renewal Date:</Text>
                <Text
                  className="sub-value"
                  numberOfLines={1}
                  ellipsizeMode="tail"
                >
                  {renewalDate ? formatSubscriptionDateTime(renewalDate) : ""}
                </Text>
              </View>
            </View>

            <View className="sub-row">
              <View className="sub-row-copy">
                <Text className="sub-label">Status:</Text>
                <Text
                  className="sub-value"
                  numberOfLines={1}
                  ellipsizeMode="tail"
                >
                  {status ? formatStatusLabel(status) : ""}
                </Text>
              </View>
            </View>
          </View>
          {onDeletePress && (
            <Pressable
              className="sub-delete"
              onPress={onDeletePress}
              accessibilityRole="button"
              accessibilityLabel={`Delete ${name}`}
            >
              <Text className="sub-delete-text">Delete Subscription</Text>
            </Pressable>
          )}
        </View>
      )}
    </View>
  );
};

export default SubscriptionCard;
