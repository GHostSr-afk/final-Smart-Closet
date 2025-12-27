import { db } from "./db";
import {
  clothes, outfits, outfitItems,
  type Cloth, type InsertCloth, type Outfit,
  users
} from "@shared/schema";
import { eq, and, inArray } from "drizzle-orm";
import { authStorage } from "./replit_integrations/auth/storage"; // Import auth storage

export interface IStorage {
  // Auth methods required by the auth routes
  getUser(id: string): Promise<typeof users.$inferSelect | undefined>;
  upsertUser(user: typeof users.$inferInsert): Promise<typeof users.$inferSelect>;
  
  // App methods
  createCloth(userId: string, cloth: InsertCloth): Promise<Cloth>;
  getClothes(userId: string, category?: string): Promise<Cloth[]>;
  deleteCloth(userId: string, id: number): Promise<void>;
  createOutfit(userId: string, clothIds: number[], name?: string): Promise<Outfit>;
  getOutfits(userId: string): Promise<(Outfit & { items: Cloth[] })[]>;
  getAllClothesForSuggestion(userId: string): Promise<Cloth[]>;
}

export class DatabaseStorage implements IStorage {
  // Delegate auth methods to authStorage
  async getUser(id: string) {
    return authStorage.getUser(id);
  }
  async upsertUser(user: typeof users.$inferInsert) {
    return authStorage.upsertUser(user);
  }

  async createCloth(userId: string, cloth: InsertCloth): Promise<Cloth> {
    const [newCloth] = await db.insert(clothes).values({ ...cloth, userId }).returning();
    return newCloth;
  }

  async getClothes(userId: string, category?: string): Promise<Cloth[]> {
    if (category && category !== "All") {
       return await db.select().from(clothes).where(and(eq(clothes.userId, userId), eq(clothes.category, category as any)));
    }
    return await db.select().from(clothes).where(eq(clothes.userId, userId));
  }

  async deleteCloth(userId: string, id: number): Promise<void> {
    await db.delete(clothes).where(and(eq(clothes.id, id), eq(clothes.userId, userId)));
  }

  async getAllClothesForSuggestion(userId: string): Promise<Cloth[]> {
    return await db.select().from(clothes).where(eq(clothes.userId, userId));
  }

  async createOutfit(userId: string, clothIds: number[], name?: string): Promise<Outfit> {
    const [outfit] = await db.insert(outfits).values({ userId, name }).returning();
    
    if (clothIds.length > 0) {
      await db.insert(outfitItems).values(
        clothIds.map(clothId => ({
          outfitId: outfit.id,
          clothId
        }))
      );
    }
    return outfit;
  }

  async getOutfits(userId: string): Promise<(Outfit & { items: Cloth[] })[]> {
    const userOutfits = await db.select().from(outfits).where(eq(outfits.userId, userId));
    
    const results = [];
    for (const outfit of userOutfits) {
      const items = await db
        .select({
          cloth: clothes
        })
        .from(outfitItems)
        .innerJoin(clothes, eq(outfitItems.clothId, clothes.id))
        .where(eq(outfitItems.outfitId, outfit.id));
        
      results.push({
        ...outfit,
        items: items.map(i => i.cloth)
      });
    }
    return results;
  }
}

export const storage = new DatabaseStorage();
