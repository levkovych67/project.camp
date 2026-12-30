// src/entities/camp/types.ts
// Модель даних табору. Джерело — JSON у src/server/data (див. docs/05-backend-i-fop.md).
import type { AgeRange, AgeVerdict, Quote } from './logic.ts';

export type CampValue = {
  slug: string;
  title: string;
  /** Формулювання цінності зі сторінки «Про нас» старого сайту */
  quote: string;
  pitch: string;
  /** Колір поля 3D-сцени та колір тексту на ньому */
  stage: string;
  ink: string;
  /** Чотири локації цієї путівки */
  locations: string[];
};

export type CampLocation = {
  slug: string;
  name: string;
  /** Назва бази на старому сайті projectcamp.fun */
  realBase: string;
  village: string;
  region: string;
  capacity: number;
  rooms: string;
  amenities: string[];
  about: string;
  /** Ключ 3D-моделі будиночка */
  model: string;
  /** ФОП, якому належить локація. Реквізити живуть лише на сервері (fops.json) */
  fopId: string;
};

export type CampShift = {
  id: string;
  location: string;
  name: string;
  start: string;
  end: string;
  ages: AgeRange;
  price: number;
  deposit: number;
  capacity: number;
  /** site — заїзд зі старого сайту; demo — тестовий розклад до затвердження справжнього */
  source: 'site' | 'demo';
  siteName?: string;
};

export type Pricing = {
  deposit: number;
  maxChildren: number;
  transfers: { city: string; oneWay: number }[];
};

export type Catalog = {
  values: CampValue[];
  locations: CampLocation[];
  shifts: CampShift[];
  pricing: Pricing;
};

export type Fop = {
  id: string;
  location: string;
  name: string | null;
  ipn: string | null;
  iban: string | null;
  bank: string | null;
  taxGroup: number | null;
  status: 'placeholder' | 'ready';
  note?: string;
};

export type BookingInput = {
  value: string;
  location: string;
  shift: string;
  children: { name: string; birth: string }[];
  parent: { name: string; phone: string; email?: string; telegram?: string };
  /** Місто трансферу з pricing.transfers або 'self' — добираємося самі */
  transferCity: string;
  comment?: string;
};

export type Booking = {
  number: string;
  createdAt: string;
  status: 'new' | 'confirmed' | 'cancelled';
  value: string;
  location: string;
  shift: string;
  start: string;
  end: string;
  ages: AgeRange;
  fopId: string;
  children: { name: string; birth: string; age: number; verdict: AgeVerdict }[];
  /** Є дитина поза віковими межами в рамках винятку — заявку має підтвердити менеджер */
  needsReview: boolean;
  parent: { name: string; phone: string; email?: string; telegram?: string };
  transferCity: string;
  comment?: string;
  totals: Quote;
};

/** Заїзд, яким його бачить клієнт: з кількістю вільних місць */
export type ShiftView = CampShift & { seatsLeft: number };
/** Локація без серверних полів (fopId клієнту не потрібен) */
export type LocationView = Omit<CampLocation, 'fopId'>;
