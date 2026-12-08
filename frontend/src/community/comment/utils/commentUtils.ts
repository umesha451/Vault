import { DateTime } from "luxon";

/** "5m", "1h", "3d" for the thread and the Comments list. Shared by both. */
export const formatCommentAge = (createdAt: string, now: DateTime): string => {
  const minutes = Math.max(
    0,
    Math.floor(now.diff(DateTime.fromISO(createdAt), "minutes").minutes)
  );
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  return `${Math.floor(hours / 24)}d`;
};
