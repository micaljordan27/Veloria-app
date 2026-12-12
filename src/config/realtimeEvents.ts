// VELORIA realtime event + room catalog — dependency-free constants (synced with project-web)

export const RT_EVENTS = {
  QUEUE: 'queue',
  BOOKING_UPDATE: 'booking:update',
  PAYMENT_UPDATE: 'payment:update',
  NOTIFICATION_NEW: 'notification:new',
  PRESENCE_UPDATE: 'presence:update',
  SHOP_ORDER_UPDATE: 'shop:order:update',
  WALLET_UPDATE: 'wallet:update',
  CONSULTATION_UPDATE: 'consultation:update',
} as const;

export type RtEvent = (typeof RT_EVENTS)[keyof typeof RT_EVENTS];

export const rtRoom = {
  user: (userId: string): string => `u:${userId}`,
  biz: (artistId: string): string => `biz:${artistId}`,
  queue: (artistId: string): string => `q:${artistId}`,
  booking: (bookingId: string): string => `b:${bookingId}`,
  admin: (): string => 'adm',
} as const;
