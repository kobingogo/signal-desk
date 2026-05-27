export type BadgeTone = "new" | "ok" | "warn" | "danger" | "archive";

export type SignalStatusCode =
  | "UNREVIEWED"
  | "EARLY_SIGNAL"
  | "NEEDS_CORROBORATION"
  | "PARTIALLY_CORROBORATED"
  | "OFFICIAL_RESPONSE_FOUND"
  | "FORMALLY_CONFIRMED"
  | "WEAKENED"
  | "DISPROVEN"
  | "ARCHIVED";

export type VerificationResultCode =
  | "REINFORCES"
  | "WEAKENS"
  | "DISPROVES"
  | "REMAINS_UNKNOWN";

export type SignalStatusMeta = {
  label: string;
  tone: BadgeTone;
  progress: number;
};

export type VerificationResultMeta = {
  label: string;
  tone: BadgeTone;
};

const signalStatusMetaByCode: Record<SignalStatusCode, SignalStatusMeta> = {
  UNREVIEWED: { label: "未审阅", tone: "archive", progress: 1 },
  EARLY_SIGNAL: { label: "早期信号", tone: "warn", progress: 2 },
  NEEDS_CORROBORATION: { label: "待交叉验证", tone: "new", progress: 3 },
  PARTIALLY_CORROBORATED: { label: "部分验证", tone: "new", progress: 4 },
  OFFICIAL_RESPONSE_FOUND: { label: "官方回应", tone: "ok", progress: 4 },
  FORMALLY_CONFIRMED: { label: "正式确认", tone: "ok", progress: 5 },
  WEAKENED: { label: "削弱", tone: "danger", progress: 4 },
  DISPROVEN: { label: "证伪", tone: "danger", progress: 5 },
  ARCHIVED: { label: "归档", tone: "archive", progress: 0 }
};

const verificationResultMetaByCode: Record<
  VerificationResultCode,
  VerificationResultMeta
> = {
  REINFORCES: { label: "补强", tone: "ok" },
  WEAKENS: { label: "削弱", tone: "danger" },
  DISPROVES: { label: "证伪", tone: "danger" },
  REMAINS_UNKNOWN: { label: "保持未知", tone: "warn" }
};

export function getSignalStatusMeta(
  status: SignalStatusCode
): SignalStatusMeta {
  return signalStatusMetaByCode[status];
}

export function getVerificationResultMeta(
  result: VerificationResultCode
): VerificationResultMeta {
  return verificationResultMetaByCode[result];
}
