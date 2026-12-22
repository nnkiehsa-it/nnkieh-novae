import * as React from "react";
import { create } from "zustand";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { listPushDevices, unregisterPushToken } from "@/services/push-notifications";
import { getPushDeviceId, revokeCurrentDevicePush } from "@/services/push-token-registration";

export { isPushDeviceLimitError } from "@/services/push-notifications";

/**
 * Why the device list is open: `full` when turning push on was refused
 * because the account is at its device limit, so freeing one can carry on
 * with what the reader was doing.
 */
interface DeviceListRequest {
  full: boolean;
  /** Called after a device is removed. */
  onRemoved?: () => void;
}

const useRequestStore = create<{ request: DeviceListRequest | null }>(() => ({ request: null }));

/** Opens the account's push device list, from settings or from a refused registration. */
export function openPushDevices(next: DeviceListRequest = { full: false }) {
  useRequestStore.setState({ request: next });
}

export function closePushDevices() {
  useRequestStore.setState({ request: null });
}

export function usePushDeviceRequest() {
  return useRequestStore((state) => state.request);
}

const DEVICES_KEY = ["push", "devices"] as const;

/** The devices this account receives push on, and removing one. */
export function usePushDevices(enabled: boolean) {
  const client = useQueryClient();
  const query = useQuery({ enabled, queryFn: listPushDevices, queryKey: DEVICES_KEY });
  const current = React.useMemo(() => getPushDeviceId(), []);
  const remove = React.useCallback(async (deviceId: string) => {
    // This device also forgets it was registered, so it does not quietly re-register.
    if (deviceId === current) await revokeCurrentDevicePush();
    else await unregisterPushToken(deviceId);
    await client.invalidateQueries({ queryKey: DEVICES_KEY });
  }, [client, current]);
  return { current, devices: query.data?.devices, error: query.error, limit: query.data?.limit, refetch: query.refetch, remove };
}
