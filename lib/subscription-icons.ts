import * as simpleIcons from "simple-icons";
import type { SimpleIcon } from "simple-icons";
import type { ImageSourcePropType } from "react-native";
import { icons } from "@/constants/icons";

const normalize = (value: string) =>
  value.toLowerCase().replace(/[^a-z0-9]/g, "");

const iconCatalog: SimpleIcon[] = Object.values(simpleIcons);

const searchableIcons = iconCatalog
  .map((icon) => ({
    icon,
    slug: normalize(icon.slug),
    title: normalize(icon.title),
  }))
  .sort(
    (left, right) =>
      Math.max(right.slug.length, right.title.length) -
      Math.max(left.slug.length, left.title.length),
  );

const iconsBySlug = new Map(iconCatalog.map((icon) => [icon.slug, icon]));
const localBrandIcons: [string, ImageSourcePropType][] = [
  ["adobe", icons.adobe],
  ["canva", icons.canva],
  ["claude", icons.claude],
  ["dropbox", icons.dropbox],
  ["figma", icons.figma],
  ["github", icons.github],
  ["medium", icons.medium],
  ["notion", icons.notion],
  ["openai", icons.openai],
  ["spotify", icons.spotify],
];

export function findSubscriptionBrandIconSlug(
  name: string,
): string | undefined {
  const normalizedName = normalize(name);
  if (!normalizedName) {
    return undefined;
  }

  const exactMatch = searchableIcons.find(
    ({ slug, title }) => slug === normalizedName || title === normalizedName,
  );
  if (exactMatch) {
    return exactMatch.icon.slug;
  }

  const nameTokens = new Set(
    name
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter(Boolean),
  );
  const match = searchableIcons.find(
    ({ slug, title }) =>
      (slug.length > 1 && nameTokens.has(slug)) ||
      (slug.length >= 4 && normalizedName.includes(slug)) ||
      (title.length >= 4 && normalizedName.includes(title)),
  );

  return match?.icon.slug;
}

export function getSubscriptionBrandIcon(slug: string): SimpleIcon | undefined {
  return iconsBySlug.get(slug);
}

export function findSubscriptionLocalIcon(
  name: string,
): ImageSourcePropType | undefined {
  const normalizedName = normalize(name);
  const match = localBrandIcons.find(([brand]) =>
    normalizedName.includes(brand),
  );
  return match?.[1];
}
