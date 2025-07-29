import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertRuleSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all rules
  app.get("/api/rules", async (req, res) => {
    try {
      const rules = await storage.getRules();
      res.json(rules);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch rules" });
    }
  });

  // Get single rule
  app.get("/api/rules/:id", async (req, res) => {
    try {
      const rule = await storage.getRule(req.params.id);
      if (!rule) {
        return res.status(404).json({ message: "Rule not found" });
      }
      res.json(rule);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch rule" });
    }
  });

  // Create rule
  app.post("/api/rules", async (req, res) => {
    try {
      const validatedData = insertRuleSchema.parse(req.body);
      const rule = await storage.createRule(validatedData);
      res.status(201).json(rule);
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ message: error.message });
      } else {
        res.status(500).json({ message: "Failed to create rule" });
      }
    }
  });

  // Update rule
  app.put("/api/rules/:id", async (req, res) => {
    try {
      const validatedData = insertRuleSchema.partial().parse(req.body);
      const rule = await storage.updateRule(req.params.id, validatedData);
      if (!rule) {
        return res.status(404).json({ message: "Rule not found" });
      }
      res.json(rule);
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ message: error.message });
      } else {
        res.status(500).json({ message: "Failed to update rule" });
      }
    }
  });

  // Delete rule
  app.delete("/api/rules/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteRule(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Rule not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete rule" });
    }
  });

  // Get all operators
  app.get("/api/operators", async (req, res) => {
    try {
      const category = req.query.category as string;
      const operators = category 
        ? await storage.getOperatorsByCategory(category)
        : await storage.getOperators();
      res.json(operators);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch operators" });
    }
  });

  // Get database columns
  app.get("/api/database-columns", async (req, res) => {
    try {
      const tableName = req.query.table as string;
      const columns = tableName
        ? await storage.getDatabaseColumnsByTable(tableName)
        : await storage.getDatabaseColumns();
      res.json(columns);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch database columns" });
    }
  });

  // Test rule endpoint (mock implementation for now)
  app.post("/api/rules/:id/test", async (req, res) => {
    try {
      const rule = await storage.getRule(req.params.id);
      if (!rule) {
        return res.status(404).json({ message: "Rule not found" });
      }

      // Mock test results
      const testResults = {
        success: true,
        matchedRecords: Math.floor(Math.random() * 1000) + 100,
        totalRecords: 1200,
        executionTime: (Math.random() * 0.5 + 0.1).toFixed(2) + "s",
        sampleResults: [
          { client_code: "testclient", event_code: "EVT_ATTEND", scope_level: 10 },
          { client_code: "testclient", event_code: "EVT_TEST", scope_level: 8 },
          { client_code: "testclient", event_code: "EVT_PUNCH_ACC", scope_level: 6 },
        ],
        testedAt: new Date().toISOString()
      };

      res.json(testResults);
    } catch (error) {
      res.status(500).json({ message: "Failed to test rule" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
