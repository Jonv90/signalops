import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import OpenAI from "openai";
import { isAuthenticated, requireTechOrAdmin, requireAdmin } from "./replit_integrations/auth";

// Initialize OpenAI client - Replit handles the API key automatically via the integration
const openai = new OpenAI({ 
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // --- Intersections ---
  app.get(api.intersections.list.path, isAuthenticated, async (req, res) => {
    const results = await storage.getIntersections();
    res.json(results);
  });

  app.get(api.intersections.get.path, isAuthenticated, async (req, res) => {
    const id = Number(req.params.id);
    const result = await storage.getIntersection(id);
    if (!result) return res.status(404).json({ message: "Intersection not found" });
    res.json(result);
  });

  app.patch(api.intersections.update.path, ...requireAdmin, async (req, res) => {
    const id = Number(req.params.id);
    try {
      const input = api.intersections.update.input.parse(req.body);
      const result = await storage.updateIntersection(id, input);
      res.json(result);
    } catch (error) {
       return res.status(404).json({ message: "Intersection not found" });
    }
  });

  // --- Logs ---
  app.get(api.logs.list.path, isAuthenticated, async (req, res) => {
    const intersectionId = req.query.intersectionId ? Number(req.query.intersectionId) : undefined;
    const results = await storage.getLogs(intersectionId);
    res.json(results);
  });

  app.post(api.logs.create.path, ...requireTechOrAdmin, async (req, res) => {
    try {
      const input = api.logs.create.input.parse(req.body);
      const result = await storage.createLog(input);
      res.status(201).json(result);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.delete(api.logs.delete.path, ...requireAdmin, async (req, res) => {
    const id = Number(req.params.id);
    await storage.deleteLog(id);
    res.status(204).end();
  });

  // --- AI Assistant ---
  app.post(api.ai.diagnose.path, ...requireTechOrAdmin, async (req, res) => {
    try {
      const { errorCode, context } = api.ai.diagnose.input.parse(req.body);

      // System instruction for the AI
      const systemPrompt = `You are a Senior Traffic Signal Technician. 
      Your goal is to help a junior technician diagnose traffic signal issues.
      Provide a list of concise, actionable diagnostic steps.
      If the error is "Red Fail", specifically mention checking load switches, conflict monitor (MMU), and terminal blocks.
      Be professional and safety-conscious.`;

      const userPrompt = `I have a traffic signal error: "${errorCode}". ${context ? `Context: ${context}` : ""}
      What steps should I take to diagnose and fix this?`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ],
        response_format: { type: "json_object" }, // Force JSON response for structured steps
      });

      const content = response.choices[0].message.content || "{}";
      
      // We'll try to parse the JSON, but fallback to text if needed. 
      // Ideally we ask the model for a specific JSON schema, but let's try to interpret the response.
      // A better way with "json_object" mode is to be explicit in the prompt.
      
      // Let's refine the prompt for JSON in a follow-up interaction or just parse it here if we assume the model obeys.
      // For simplicity in this turn, let's just return the raw text as advice and split by newlines for steps if possible, 
      // or just send the text.
      
      // Actually, let's do a robust implementation:
      const jsonPrompt = systemPrompt + " Respond in JSON format with two keys: 'steps' (array of strings) and 'advice' (string summary).";
      
      const jsonResponse = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
            { role: "system", content: jsonPrompt },
            { role: "user", content: userPrompt }
        ],
        response_format: { type: "json_object" }
      });
      
      const parsed = JSON.parse(jsonResponse.choices[0].message.content || "{}");
      
      res.json({
        steps: parsed.steps || [],
        advice: parsed.advice || "Check the equipment manual."
      });

    } catch (error) {
      console.error("AI Error:", error);
      res.status(500).json({ message: "Failed to generate diagnosis" });
    }
  });

  // --- Trends ---
  app.get(api.trends.mostLogs.path, isAuthenticated, async (req, res) => {
    const result = await storage.getIntersectionWithMostLogs(30);
    res.json(result);
  });

  return httpServer;
}
