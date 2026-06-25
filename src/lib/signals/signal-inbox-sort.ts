export const signalInboxSortModes = [
  "priority",
  "importance",
  "freshness",
  "source",
  "strength"
] as const;

export type SignalInboxSortMode = (typeof signalInboxSortModes)[number];

export const defaultSignalInboxSortMode: SignalInboxSortMode = "importance";
