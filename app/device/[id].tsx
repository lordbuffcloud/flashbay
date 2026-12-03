import { useLocalSearchParams, Stack } from "expo-router";
import { FlatList, Platform, Pressable, View } from "react-native";
import { useMemo } from "react";
import { useDevices } from "@/hooks/useDevices";
import { FirmwareRow } from "@/components/FirmwareRow";
import { MonoText } from "@/components/MonoText";
import { ErrorState } from "@/components/ErrorState";
import { ScreenShell } from "@/components/ScreenShell";
import {
  formatCategoryLabel,
  formatDeviceStatus,
  getActiveFirmware,
} from "@/lib/deviceHelpers";
import { PageMetadata } from "@/components/PageMetadata";
import { getBundledCatalog } from "@/lib/fetchDevices";
import { openExternal } from "@/lib/openExternal";
import type { Device } from "@/types/Device";

/** Exports a web document for every device in the bundled catalog. */
export function generateStaticParams() {
  return getBundledCatalog().devices.map(({ id }) => ({ id }));
}

export default function DeviceDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { catalog, syncing, error, refresh } = useDevices();

  const device = useMemo(() => {
    const found = catalog.devices.find((d) => d.id === id);

    if (!found) return undefined;

    const sorted = [...found.firmware].sort((a, b) => {
      if (a.archived === true && b.archived !== true) return 1;

      if (b.archived === true && a.archived !== true) return -1;

      return b.release_date.localeCompare(a.release_date);
    });

    return { ...found, firmware: sorted };
  }, [catalog, id]);

  if (!device && !syncing) {
    return (
      <ScreenShell edges={["bottom"]}>
        <View className="flex-1">
          <Stack.Screen options={{ title: "Not found" }} />
          <ErrorState
            label={error ? "Catalog sync failed" : "Device not found"}
            onRetry={error ? refresh : undefined}
          />
        </View>
      </ScreenShell>
    );
  }

  if (!device) {
    return (
      <ScreenShell edges={["bottom"]}>
        <View className="flex-1 items-center justify-center">
          <Stack.Screen options={{ title: "Loading…" }} />
          <MonoText className="text-terminal-muted text-xs">Loading device…</MonoText>
        </View>
      </ScreenShell>
    );
  }

  const activeCount = getActiveFirmware(device).length;

  const mobileFlashHint = device.firmware.some(
    (f) => f.flashable_in_browser && f.flash_url && !f.archived,
  );

  return (
    <ScreenShell edges={["bottom"]}>
      <View className="flex-1">
        <Stack.Screen options={{ title: device.name }} />
        <PageMetadata
          path={`/device/${device.id}`}
          title={`${device.name} firmware`}
          description={`Browse firmware releases and source links for ${device.name} by ${device.manufacturer}.`}
        />
        <FlatList
          data={device.firmware}
          keyExtractor={(item) => `${item.fork}-${item.name}-${item.version}`}
          renderItem={({ item }) => <FirmwareRow firmware={item} />}
          ItemSeparatorComponent={() => <View className="h-2" />}
          ListHeaderComponent={
            <DeviceHeader device={device} activeCount={activeCount} mobileFlashHint={mobileFlashHint} />
          }
          contentContainerStyle={{ paddingHorizontal: 12, paddingTop: 8, paddingBottom: 24 }}
        />
      </View>
    </ScreenShell>
  );
}

interface DeviceHeaderProps {
  device: Device;
  activeCount: number;
  mobileFlashHint: boolean;
}

function DeviceHeader({ device, activeCount, mobileFlashHint }: DeviceHeaderProps) {
  const isMobile = Platform.OS !== "web";
  const statusLabel = formatDeviceStatus(device.status);

  return (
    <View className="mb-4">
      <View className="flex-row flex-wrap items-center gap-2">
        <MonoText className="text-terminal-green text-xl font-bold">{device.name}</MonoText>
        {statusLabel && (
          <View className="border border-terminal-amber px-2 py-1">
            <MonoText className="text-terminal-amber text-[10px] font-bold">{statusLabel}</MonoText>
          </View>
        )}
      </View>
      <MonoText className="text-terminal-muted text-sm mt-1">{device.manufacturer}</MonoText>

      <View className="flex-row flex-wrap mt-3 gap-2">
        <View className="border border-terminal-amber px-2 py-1">
          <MonoText className="text-terminal-amber text-[10px]">
            {formatCategoryLabel(device.category)}
          </MonoText>
        </View>
        {device.tags.slice(0, 8).map((tag) => (
          <View key={tag} className="border border-terminal-border px-2 py-1">
            <MonoText className="text-terminal-muted text-[10px]">{tag}</MonoText>
          </View>
        ))}
      </View>

      <MonoText className="text-terminal-text text-sm mt-4 leading-6">{device.description}</MonoText>

      <Pressable
        onPress={() => openExternal(device.url)}
        className="mt-4 self-start border border-terminal-green px-4 py-3 min-h-[44px] justify-center active:bg-terminal-border"
      >
        <MonoText className="text-terminal-green text-xs font-bold">Vendor / project page →</MonoText>
      </Pressable>

      {isMobile && mobileFlashHint && (
        <View className="mt-4 border border-terminal-amber bg-terminal-surface px-4 py-3">
          <MonoText className="text-terminal-amber text-xs font-bold">Flash on desktop</MonoText>
          <MonoText className="text-terminal-muted text-xs mt-2 leading-5">
            In-browser flashing needs Chrome or Edge on a desktop. Open:
          </MonoText>
          <MonoText className="text-terminal-text text-xs mt-2 leading-5" selectable>
            https://flashbay.ck42x.com/device/{device.id}
          </MonoText>
        </View>
      )}

      <View className="h-px bg-terminal-border mt-5" />
      <MonoText className="text-terminal-muted text-xs mt-4 mb-2">
        Firmware · {activeCount} active · {device.firmware.length} total
      </MonoText>
    </View>
  );
}
