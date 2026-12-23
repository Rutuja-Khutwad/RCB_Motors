import { Router } from "express";
import { publicContentSchema, type PublicContent } from "@rcbmotors/shared";
import { asyncHandler } from "../lib/async-handler.js";
import { prisma } from "../lib/prisma.js";
import { readSettings } from "../lib/settings.js";

export const contentRouter = Router();

contentRouter.get(
  "/",
  asyncHandler(async (_req, res) => {
    const now = new Date();
    const [settings, showrooms, banners, testimonials, faqs] = await Promise.all([
      readSettings(),
      prisma.showroom.findMany({
        where: { isActive: true },
        orderBy: [{ order: "asc" }, { createdAt: "asc" }]
      }),
      prisma.banner.findMany({
        where: {
          isActive: true,
          OR: [{ startsAt: null }, { startsAt: { lte: now } }],
          AND: [{ OR: [{ endsAt: null }, { endsAt: { gte: now } }] }]
        },
        orderBy: [{ placement: "asc" }, { order: "asc" }, { updatedAt: "desc" }]
      }),
      prisma.testimonial.findMany({
        where: { isPublished: true },
        orderBy: [{ order: "asc" }, { createdAt: "asc" }]
      }),
      prisma.faq.findMany({
        where: { isPublished: true },
        orderBy: [{ order: "asc" }]
      })
    ]);

    const payload = publicContentSchema.parse({
      settings,
      showrooms: showrooms.map((showroom) => ({
        ...showroom,
        createdAt: showroom.createdAt.toISOString(),
        updatedAt: showroom.updatedAt.toISOString()
      })),
      banners: banners.map((banner) => ({
        id: banner.id,
        title: banner.title,
        subtitle: banner.subtitle,
        imageUrl: banner.imageUrl,
        linkUrl: banner.linkUrl,
        placement: banner.placement,
        order: banner.order
      })),
      testimonials: testimonials.map((item) => ({
        id: item.id,
        name: item.name,
        city: item.city,
        rating: item.rating,
        quote: item.quote,
        carName: item.carName,
        order: item.order
      })),
      faqs: faqs.map((item) => ({
        id: item.id,
        question: item.question,
        answer: item.answer,
        category: item.category,
        order: item.order
      }))
    } satisfies PublicContent);

    res.json({ data: payload });
  })
);
