import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup Auth FIRST
  await setupAuth(app);
  registerAuthRoutes(app);

  // Protected routes
  app.get(api.clothes.list.path, isAuthenticated, async (req, res) => {
    const userId = (req.user as any).claims.sub;
    const category = req.query.category as string | undefined;
    const clothes = await storage.getClothes(userId, category);
    res.json(clothes);
  });

  app.post(api.clothes.create.path, isAuthenticated, async (req, res) => {
    const userId = (req.user as any).claims.sub;
    try {
      const input = api.clothes.create.input.parse(req.body);
      const cloth = await storage.createCloth(userId, input);
      res.status(201).json(cloth);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.delete(api.clothes.delete.path, isAuthenticated, async (req, res) => {
    const userId = (req.user as any).claims.sub;
    await storage.deleteCloth(userId, Number(req.params.id));
    res.status(204).send();
  });

  app.get(api.outfits.list.path, isAuthenticated, async (req, res) => {
    const userId = (req.user as any).claims.sub;
    const outfits = await storage.getOutfits(userId);
    res.json(outfits);
  });

  app.post(api.outfits.create.path, isAuthenticated, async (req, res) => {
    const userId = (req.user as any).claims.sub;
    try {
      const input = api.outfits.create.input.parse(req.body);
      const outfit = await storage.createOutfit(userId, input.clothIds, input.name);
      res.status(201).json(outfit);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.get(api.outfits.suggest.path, isAuthenticated, async (req, res) => {
    const userId = (req.user as any).claims.sub;
    const allClothes = await storage.getAllClothesForSuggestion(userId);

    // Filter by category
    const tops = allClothes.filter(c => c.category === "Top");
    const bottoms = allClothes.filter(c => c.category === "Bottom");
    const fullBodies = allClothes.filter(c => c.category === "Full-body");
    const shoes = allClothes.filter(c => c.category === "Shoes");

    // Random selection
    const useFullBody = (fullBodies.length > 0) && (Math.random() > 0.5 || (tops.length === 0 || bottoms.length === 0));

    let selectedTop, selectedBottom, selectedFullBody;
    let selectedShoes;

    if (useFullBody) {
      selectedFullBody = fullBodies[Math.floor(Math.random() * fullBodies.length)];
    } else if (tops.length > 0 && bottoms.length > 0) {
      selectedTop = tops[Math.floor(Math.random() * tops.length)];
      selectedBottom = bottoms[Math.floor(Math.random() * bottoms.length)];
    }

    // Pick shoes matching season of the main piece(s)
    // Simplified logic: try to match season of top or fullbody, else random
    const mainPiece = selectedFullBody || selectedTop;
    if (mainPiece && shoes.length > 0) {
      const matchingShoes = shoes.filter(s => s.season === "All" || s.season === mainPiece.season);
      if (matchingShoes.length > 0) {
        selectedShoes = matchingShoes[Math.floor(Math.random() * matchingShoes.length)];
      } else {
        selectedShoes = shoes[Math.floor(Math.random() * shoes.length)];
      }
    }

    res.json({
      top: selectedTop,
      bottom: selectedBottom,
      fullBody: selectedFullBody,
      shoes: selectedShoes
    });
  });

  return httpServer;
}
