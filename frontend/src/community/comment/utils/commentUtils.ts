import { DateTime } from "luxon";

/** "5m", "1h", "3d" for the thread and the Comments list. Shared by both. */
export const formatCommentAge = (createdAt: string, now: DateTime): string => {
  const { days, hours, minutes } = now.diff(DateTime.fromISO(createdAt), [
    "days",
    "hours",
    "minutes"
  ]);
  if (days > 0) return `${days}d`;
  if (hours > 0) return `${hours}h`;
  return `${Math.max(0, Math.floor(minutes))}m`;
};
