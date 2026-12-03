/**
 * Rough unit costs for the ops page. Placeholders: check current prices before
 * relying on them (Cloudflare R2 lists $0.015 per GB-month storage, free egress).
 */
export const COSTS = {
  usdToGbp: 0.79,
  storagePerGbMonthUsd: 0.015,
  avgPhotoMb: 2.4, // after on-device resize to 2560px, encrypted
  avgVideoMbPerSecond: 0.9, // 1080p HEVC
  avgAudioMbPerSecond: 0.03, // AAC 32kbps
  emailPer1000Usd: 0.4, // TODO(real): confirm with the chosen email provider
  smsPerMessageGbp: 0.04, // TODO(real): confirm with the chosen SMS provider
} as const;

export type Usage = { photos: number; videoSeconds: number; audioSeconds: number; readers: number; smsReaders: number };

export function monthlyCost(u: Usage) {
  const gb = (u.photos * COSTS.avgPhotoMb + u.videoSeconds * COSTS.avgVideoMbPerSecond + u.audioSeconds * COSTS.avgAudioMbPerSecond) / 1024;
  const storage = gb * COSTS.storagePerGbMonthUsd * COSTS.usdToGbp;
  const email = ((u.readers - u.smsReaders) / 1000) * COSTS.emailPer1000Usd * COSTS.usdToGbp;
  const sms = u.smsReaders * COSTS.smsPerMessageGbp;
  return { gb, storage, email, sms, total: storage + email + sms };
}
