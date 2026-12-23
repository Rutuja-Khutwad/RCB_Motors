import { Prisma } from "@prisma/client";
import type { CarStatus } from "@rcbmotors/shared";
import { AppError } from "./errors.js";
import { logger } from "./logger.js";
import { prisma } from "./prisma.js";
import { removeStoredFile } from "./uploads.js";

/**
 * Deletes an uploaded file only when no remaining record references it.
 * Content/banner/founder/client URLs are free strings, so one upload
 * can be shared by several records — refcount across every referencing
 * table first. Best-effort: never throws, so a cleanup failure cannot turn
 * an already successful update/delete into a 500.
 */
export async function removeSharedFileIfUnused(url: string | null | undefined): Promise<void> {
  if (!url || !url.startsWith("/uploads/")) return;
  const targets = url.endsWith(".webp") ? [url, `${url.slice(0, -".webp".length)}-light.webp`] : [url];
  try {
    const [banners, founders, clients, cars, pageSeos, carImages, sellLeads] =
      await Promise.all([
        prisma.banner.count({ where: { imageUrl: { in: targets } } }),
        prisma.founder.count({ where: { photoUrl: { in: targets } } }),
        prisma.client.count({ where: { logoUrl: { in: targets } } }),
        prisma.car.count({ where: { ogImage: { in: targets } } }),
        prisma.pageSeo.count({ where: { ogImage: { in: targets } } }),
        prisma.carImage.count({
          where: { OR: [{ url: { in: targets } }, { thumbnailUrl: { in: targets } }] }
        }),
        prisma.sellLead.count({ where: { photos: { hasSome: targets } } })
      ]);
    const total = banners + founders + clients + cars + pageSeos + carImages + sellLeads;
    if (total > 0) return;
    await removeStoredFile(url);
  } catch (error) {
    logger.warn({ err: error, url }, "Could not clean up unused upload (best-effort)");
  }
}

/**
 * Retries an operation whose freshly-computed unique value (slug/stockId)
 * may have been taken concurrently. The slug/stockId computation must happen
 * inside `attempt` so each retry uses a fresh candidate.
 */
export async function retryOnUniqueConflict<T>(attempt: () => Promise<T>): Promise<T> {
  let lastError: unknown = null;
  for (let i = 0; i < 5; i += 1) {
    try {
      return await attempt();
    } catch (error) {
      lastError = error;
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        continue;
      }
      throw error;
    }
  }
  throw AppError.conflict("Could not allocate a unique slug. Try again.", {
    cause: lastError instanceof Error ? lastError.message : undefined
  });
}

export const CAR_STATUS_HISTORY_INCLUDE = {
  orderBy: { createdAt: "desc" }
} satisfies Prisma.StatusHistoryFindManyArgs;

export const carListInclude = {
  images: { orderBy: [{ isCover: "desc" }, { order: "asc" }] },
  expenses: { select: { amount: true } }
} satisfies Prisma.CarInclude;

export const carDetailInclude = {
  showroom: true,
  images: { orderBy: [{ isCover: "desc" }, { order: "asc" }] },
  inspectionItems: { orderBy: { order: "asc" } },
  expenses: { orderBy: { date: "desc" } },
  priceHistory: { orderBy: { createdAt: "desc" } },
  statusHistory: { orderBy: { createdAt: "desc" } }
} satisfies Prisma.CarInclude;

export type CarListRecord = Prisma.CarGetPayload<{ include: typeof carListInclude }>;
export type CarDetailRecord = Prisma.CarGetPayload<{ include: typeof carDetailInclude }>;

export function buildCarTitle(
  year: number,
  make: string,
  model: string,
  variant: string
): string {
  return `${year} ${make} ${model} ${variant}`.replace(/\s+/g, " ").trim();
}

export function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100);
}

export async function nextStockId(): Promise<string> {
  const rows = await prisma.car.findMany({ select: { stockId: true } });
  let highest = 0;
  for (const row of rows) {
    const match = /^RCB-(\d+)$/.exec(row.stockId);
    if (match) highest = Math.max(highest, Number(match[1]));
  }
  return `RCB-${String(highest + 1).padStart(4, "0")}`;
}

export async function uniqueSlug(base: string, ignoreId?: string): Promise<string> {
  const root = slugify(base) || "car";
  let candidate = root;
  let suffix = 2;

  for (;;) {
    const existing = await prisma.car.findUnique({
      where: { slug: candidate },
      select: { id: true }
    });
    if (!existing || existing.id === ignoreId) return candidate;
    candidate = `${root}-${suffix}`;
    suffix += 1;
  }
}

export function defaultSeoTitle(title: string): string {
  return `${title} for sale | RCB Motors`;
}

export function defaultSeoDescription(input: {
  title: string;
  kmsDriven: number;
  fuelType: string;
  transmission: string;
  ownerCount: number;
}): string {
  const kms = new Intl.NumberFormat("en-IN").format(input.kmsDriven);
  const owner = input.ownerCount <= 1 ? "one owner" : `${input.ownerCount} owners`;
  return `${input.title}, ${kms} km, ${input.fuelType.toLowerCase()} ${input.transmission.toLowerCase()}, ${owner}. Inspected and available at RCB Motors.`;
}

function daysBetween(start: Date, end: Date): number {
  const milliseconds = end.getTime() - start.getTime();
  return Math.max(0, Math.floor(milliseconds / 86_400_000));
}

function serialise<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export function adminCarAuditSnapshot(car: {
  stockId: string;
  title: string;
  status: CarStatus;
  price: number;
  isFeatured: boolean;
  featuredOrder: number | null;
  showroomId: string;
}) {
  return {
    stockId: car.stockId,
    title: car.title,
    status: car.status,
    price: car.price,
    isFeatured: car.isFeatured,
    featuredOrder: car.featuredOrder,
    showroomId: car.showroomId
  };
}

export function serializeAdminCarListItem(car: CarListRecord) {
  const expensesTotal = car.expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const commercial = {
    daysInStock:
      car.purchaseDate === null
        ? undefined
        : daysBetween(car.purchaseDate, car.soldDate ?? new Date()),
    expensesTotal,
    profit:
      car.soldPrice !== null && car.purchasePrice !== null
        ? car.soldPrice - car.purchasePrice - expensesTotal
        : null
  };

  const payload: Record<string, unknown> = {
    id: car.id,
    stockId: car.stockId,
    slug: car.slug,
    make: car.make,
    model: car.model,
    variant: car.variant,
    title: car.title,
    yearOfManufacture: car.yearOfManufacture,
    yearOfRegistration: car.yearOfRegistration,
    ownerCount: car.ownerCount,
    fuelType: car.fuelType,
    bsNorm: car.bsNorm,
    transmission: car.transmission,
    bodyType: car.bodyType,
    colour: car.colour,
    kmsDriven: car.kmsDriven,
    registrationCode: car.registrationCode,
    insuranceType: car.insuranceType,
    insuranceValidTill: car.insuranceValidTill.toISOString(),
    servicePackage: car.servicePackage,
    servicePackageValidTill: car.servicePackageValidTill?.toISOString() ?? null,
    price: car.price,
    nonAccidental: car.nonAccidental,
    nonFlooded: car.nonFlooded,
    genuineKms: car.genuineKms,
    serviceHistory: car.serviceHistory,
    cleanPaperwork: car.cleanPaperwork,
    status: car.status,
    isFeatured: car.isFeatured,
    featuredOrder: car.featuredOrder,
    reservedUntil: car.reservedUntil?.toISOString() ?? null,
    images: serialise(car.images),
    createdAt: car.createdAt.toISOString(),
    updatedAt: car.updatedAt.toISOString()
  };

  payload.daysInStock = commercial.daysInStock;
  payload.expensesTotal = commercial.expensesTotal;
  payload.profit = commercial.profit;

  return payload;
}

export function serializeAdminCarDetail(car: CarDetailRecord) {
  const expensesTotal = car.expenses.reduce((sum, expense) => sum + expense.amount, 0);
  const daysInStock =
    car.purchaseDate === null
      ? undefined
      : daysBetween(car.purchaseDate, car.soldDate ?? new Date());
  const profit =
    car.soldPrice !== null && car.purchasePrice !== null
      ? car.soldPrice - car.purchasePrice - expensesTotal
      : null;

  const payload = serialise(car) as Record<string, unknown>;

  payload.daysInStock = daysInStock;
  payload.expensesTotal = expensesTotal;
  payload.profit = profit;

  return payload;
}
