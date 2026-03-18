import { IDEProjectTelemetry } from '../types';

export function getIdeTelemetryUpdatedAt(telemetry?: IDEProjectTelemetry | null) {
  const updatedAt = telemetry?.updatedAt;

  if (typeof updatedAt === 'number' && Number.isFinite(updatedAt)) {
    return updatedAt;
  }

  const parsed = Number(updatedAt);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function shouldApplyRemoteIdeTelemetry(
  local: IDEProjectTelemetry | null | undefined,
  remote: IDEProjectTelemetry | null | undefined,
) {
  if (!remote) return false;
  if (!local) return true;

  const localUpdatedAt = getIdeTelemetryUpdatedAt(local);
  const remoteUpdatedAt = getIdeTelemetryUpdatedAt(remote);

  if (remoteUpdatedAt === 0 && localUpdatedAt > 0) {
    return false;
  }

  return remoteUpdatedAt > localUpdatedAt;
}
