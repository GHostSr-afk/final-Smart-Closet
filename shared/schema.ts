import { pgTable, text, serial, integer, boolean, timestamp, varchar, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

export * from "./models/auth";
import { users } from "./models/auth";

export const categoryEnum = pgEnum("category", ["Top", "Bottom", "Full-body", "Shoes", "Outerwear"]);
export const seasonEnum = pgEnum("season", ["Summer", "Winter", "All"]);

export const clothes = pgTable("clothes", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  name: text("name").notNull(),
  category: categoryEnum("category").notNull(),
  season: seasonEnum("season").notNull(),
  imageUrl: text("image_url").notNull(),
  lastWorn: timestamp("last_worn"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const outfits = pgTable("outfits", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  name: text("name"), // Optional name for saved outfit
  createdAt: timestamp("created_at").defaultNow(),
});

export const outfitItems = pgTable("outfit_items", {
  id: serial("id").primaryKey(),
  outfitId: integer("outfit_id").notNull().references(() => outfits.id),
  clothId: integer("cloth_id").notNull().references(() => clothes.id),
});

export const clothesRelations = relations(clothes, ({ one, many }) => ({
  user: one(users, {
    fields: [clothes.userId],
    references: [users.id],
  }),
}));

export const outfitsRelations = relations(outfits, ({ one, many }) => ({
  user: one(users, {
    fields: [outfits.userId],
    references: [users.id],
  }),
  items: many(outfitItems),
}));

export const outfitItemsRelations = relations(outfitItems, ({ one }) => ({
  outfit: one(outfits, {
    fields: [outfitItems.outfitId],
    references: [outfits.id],
  }),
  cloth: one(clothes, {
    fields: [outfitItems.clothId],
    references: [clothes.id],
  }),
}));

export const insertClothSchema = createInsertSchema(clothes).omit({ id: true, createdAt: true, userId: true });
export const insertOutfitSchema = createInsertSchema(outfits).omit({ id: true, createdAt: true, userId: true });

export type Cloth = typeof clothes.$inferSelect;
export type InsertCloth = z.infer<typeof insertClothSchema>;
export type Outfit = typeof outfits.$inferSelect;
export type OutfitItem = typeof outfitItems.$inferSelect;
