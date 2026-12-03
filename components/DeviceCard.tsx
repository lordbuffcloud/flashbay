import { Pressable, View } from "react-native";
import { Image } from "expo-image";
import { Link } from "expo-router";
import { MonoText } from "./MonoText";
import {
  formatCategoryLabel,
  formatDeviceStatus,
  getActiveFirmware,
  getLatestFirmware,
} from "@/lib/deviceHelpers";
import { useIsCompact } from "@/hooks/useLayout";
import type { Device } from "@/types/Device";
import { deviceImages } from "@/constants/deviceImages";

interface DeviceCardProps {
  device: Device;
}

export function DeviceCard({ device }: DeviceCardProps) {
  const compact = useIsCompact();
  const activeFirmware = getActiveFirmware(device);
  const latest = getLatestFirmware(device);
  const flashable = activeFirmware.some((f) => f.flashable_in_browser && f.flash_url);
  const hasLowConfidence = activeFirmware.some((f) => f.confidence === "LOW");
  const statusLabel = formatDeviceStatus(device.status);

  return (
    <Link href={{ pathname: "/device/[id]", params: { id: device.id } }} asChild>
      <Pressable
        className="border border-terminal-border bg-terminal-surface px-4 py-4 active:border-terminal-green min-h-[88px] no-underline"
        accessibilityRole="link"
        accessibilityLabel={`${device.name} device details`}
      >
        <View
          className={compact ? "gap-2" : "flex-row items-start justify-between gap-3"}
        >
          <View className="flex-row gap-3 flex-1 min-w-0">
            <View className="w-12 h-12 rounded border border-terminal-border overflow-hidden bg-black shrink-0">
              {deviceImages[device.id] ? (
                <Image
                  source={deviceImages[device.id]}
                  className="w-full h-full opacity-80"
                  contentFit="cover"
                />
              ) : (
                <View className="flex-1 items-center justify-center opacity-30">
                  <MonoText className="text-[10px]">?</MonoText>
                </View>
              )}
            </View>
            <View className="flex-1 min-w-0">
              <View className="flex-row flex-wrap items-center gap-x-2 gap-y-1">
                <MonoText className="text-terminal-green text-base font-bold flex-shrink">
                  {device.name}
                </MonoText>
                {statusLabel && (
                  <View className="border border-terminal-amber px-2 py-0.5">
                    <MonoText className="text-terminal-amber text-[10px] font-bold">
                      {statusLabel}
                    </MonoText>
                  </View>
                )}
              </View>
              <MonoText className="text-terminal-muted text-xs mt-1" numberOfLines={1}>
                {device.manufacturer}
              </MonoText>
            </View>
          </View>

          <View className={compact ? "flex-row flex-wrap items-center gap-2" : "items-end shrink-0"}>
            <View className="border border-terminal-border px-2 py-1">
              <MonoText className="text-terminal-amber text-[10px] tracking-wide">
                {formatCategoryLabel(device.category)}
              </MonoText>
            </View>
            {latest && (
              <MonoText
                className="text-terminal-text text-xs font-bold"
                numberOfLines={compact ? 2 : 1}
              >
                {latest.name} · {latest.version}
              </MonoText>
            )}
          </View>
        </View>

        <MonoText className="text-terminal-muted text-xs mt-2 leading-5" numberOfLines={3}>
          {device.description}
        </MonoText>

        <View className="flex-row items-center mt-3 flex-wrap gap-2">
          <MonoText className="text-terminal-muted text-xs">
            {activeFirmware.length} fork{activeFirmware.length === 1 ? "" : "s"}
          </MonoText>
          {flashable && (
            <MonoText className="text-terminal-green text-xs">web flash</MonoText>
          )}
          {hasLowConfidence && (
            <MonoText className="text-terminal-amber text-xs">needs verify</MonoText>
          )}
          <MonoText className="text-terminal-muted text-xs ml-auto">open →</MonoText>
        </View>
      </Pressable>
    </Link>
  );
}