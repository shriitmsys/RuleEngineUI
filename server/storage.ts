import { 
  type User, 
  type InsertUser,
  type Rule,
  type InsertRule,
  type Operator,
  type InsertOperator,
  type DatabaseColumn,
  type InsertDatabaseColumn
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Rule methods
  getRules(): Promise<Rule[]>;
  getRule(id: string): Promise<Rule | undefined>;
  createRule(rule: InsertRule): Promise<Rule>;
  updateRule(id: string, rule: Partial<InsertRule>): Promise<Rule | undefined>;
  deleteRule(id: string): Promise<boolean>;

  // Operator methods
  getOperators(): Promise<Operator[]>;
  getOperatorsByCategory(category: string): Promise<Operator[]>;

  // Database column methods
  getDatabaseColumns(): Promise<DatabaseColumn[]>;
  getDatabaseColumnsByTable(tableName: string): Promise<DatabaseColumn[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private rules: Map<string, Rule>;
  private operators: Map<string, Operator>;
  private databaseColumns: Map<string, DatabaseColumn>;

  constructor() {
    this.users = new Map();
    this.rules = new Map();
    this.operators = new Map();
    this.databaseColumns = new Map();
    
    // Initialize with sample data
    this.initializeSampleData();
  }

  // User methods
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // Rule methods
  async getRules(): Promise<Rule[]> {
    return Array.from(this.rules.values());
  }

  async getRule(id: string): Promise<Rule | undefined> {
    return this.rules.get(id);
  }

  async createRule(insertRule: InsertRule): Promise<Rule> {
    const id = randomUUID();
    const now = new Date();
    const rule: Rule = { 
      ...insertRule, 
      id, 
      createdAt: now,
      updatedAt: now
    };
    this.rules.set(id, rule);
    return rule;
  }

  async updateRule(id: string, updateData: Partial<InsertRule>): Promise<Rule | undefined> {
    const existingRule = this.rules.get(id);
    if (!existingRule) return undefined;

    const updatedRule: Rule = {
      ...existingRule,
      ...updateData,
      updatedAt: new Date()
    };
    this.rules.set(id, updatedRule);
    return updatedRule;
  }

  async deleteRule(id: string): Promise<boolean> {
    return this.rules.delete(id);
  }

  // Operator methods
  async getOperators(): Promise<Operator[]> {
    return Array.from(this.operators.values());
  }

  async getOperatorsByCategory(category: string): Promise<Operator[]> {
    return Array.from(this.operators.values()).filter(op => op.category === category);
  }

  // Database column methods
  async getDatabaseColumns(): Promise<DatabaseColumn[]> {
    return Array.from(this.databaseColumns.values());
  }

  async getDatabaseColumnsByTable(tableName: string): Promise<DatabaseColumn[]> {
    return Array.from(this.databaseColumns.values()).filter(col => col.tableName === tableName);
  }

  private initializeSampleData() {
    // Initialize operators
    const operatorsData = [
      { name: "Equal to", category: "comparison", operator: "eq", description: "Exact match comparison", dataTypes: ["string", "number", "boolean"] },
      { name: "Greater than", category: "comparison", operator: "gt", description: "Numeric comparison", dataTypes: ["number", "datetime"] },
      { name: "Less than", category: "comparison", operator: "lt", description: "Numeric comparison", dataTypes: ["number", "datetime"] },
      { name: "Greater than or equal", category: "comparison", operator: "gte", description: "Numeric comparison", dataTypes: ["number", "datetime"] },
      { name: "Less than or equal", category: "comparison", operator: "lte", description: "Numeric comparison", dataTypes: ["number", "datetime"] },
      { name: "Contains", category: "comparison", operator: "contains", description: "String contains substring", dataTypes: ["string"] },
      
      { name: "AND", category: "logical", operator: "and", description: "All conditions true", dataTypes: ["boolean"] },
      { name: "OR", category: "logical", operator: "or", description: "Any condition true", dataTypes: ["boolean"] },
      { name: "NOT", category: "logical", operator: "not", description: "Negate condition", dataTypes: ["boolean"] },
      
      { name: "Multiply", category: "arithmetic", operator: "multiply", description: "Multiply two fields", dataTypes: ["number"] },
      { name: "Add", category: "arithmetic", operator: "add", description: "Add two fields", dataTypes: ["number"] },
      { name: "Ratio", category: "arithmetic", operator: "ratio", description: "Ratio between two numbers", dataTypes: ["number"] },
      
      { name: "Before time", category: "time", operator: "before_time", description: "Time before specific time", dataTypes: ["datetime"] },
      { name: "After time", category: "time", operator: "after_time", description: "Time after specific time", dataTypes: ["datetime"] },
      { name: "Within hours", category: "time", operator: "within_hours", description: "Time within threshold hours", dataTypes: ["datetime"] },
      { name: "Time difference", category: "time", operator: "time_diff", description: "Time difference in units", dataTypes: ["datetime"] },
      
      { name: "Count", category: "aggregation", operator: "count", description: "Count items in array", dataTypes: ["array"] },
      { name: "Sum", category: "aggregation", operator: "sum", description: "Sum of array values", dataTypes: ["array"] },
      { name: "Average", category: "aggregation", operator: "average", description: "Calculate average", dataTypes: ["array"] },
      { name: "Streak", category: "aggregation", operator: "streak", description: "Calculate streak from date list", dataTypes: ["array"] },
      
      { name: "Threshold check", category: "custom", operator: "threshold_check", description: "Apply thresholds to field", dataTypes: ["number"] },
      { name: "Team performance", category: "custom", operator: "team_performance", description: "Evaluate team metrics", dataTypes: ["object"] },
      
      { name: "Event count in period", category: "windowing", operator: "event_count_in_period", description: "Count events in defined period", dataTypes: ["array"] },
      { name: "Rolling average", category: "windowing", operator: "rolling_average", description: "Rolling average over period", dataTypes: ["array"] },
    ];

    operatorsData.forEach(op => {
      const id = randomUUID();
      this.operators.set(id, { ...op, id });
    });

    // Initialize database columns
    const columnsData = [
      { tableName: "clientevent", columnName: "client_code", dataType: "string", description: "Client identifier code" },
      { tableName: "clientevent", columnName: "event_code", dataType: "string", description: "Event type code" },
      { tableName: "clientevent", columnName: "scope_level", dataType: "number", description: "Scope level for the event" },
      { tableName: "clientevent", columnName: "created_date", dataType: "datetime", description: "Event creation timestamp" },
      
      { tableName: "operators", columnName: "id", dataType: "string", description: "Operator unique identifier" },
      { tableName: "operators", columnName: "category", dataType: "string", description: "Operator category" },
      { tableName: "operators", columnName: "operator", dataType: "string", description: "Operator code" },
      
      { tableName: "ruleconfig", columnName: "rule_id", dataType: "string", description: "Rule configuration identifier" },
      { tableName: "ruleconfig", columnName: "client_code", dataType: "string", description: "Associated client code" },
      { tableName: "ruleconfig", columnName: "scope_level", dataType: "number", description: "Rule scope level" },
    ];

    columnsData.forEach(col => {
      const id = randomUUID();
      this.databaseColumns.set(id, { ...col, id });
    });

    // Initialize sample rules
    const sampleRules = [
      {
        name: "Attendance Bonus Rule",
        description: "Award points for regular attendance events",
        conditions: [
          { id: "1", column: "event_code", operator: "eq", value: "EVT_ATTEND", logical: "AND" },
          { id: "2", column: "scope_level", operator: "gte", value: "5", logical: "AND" }
        ],
        actions: [{ type: "award-points", parameters: "20 * 1.5" }],
        expression: "event_code = 'EVT_ATTEND' AND scope_level >= '5'",
        event: "EVT_ATTEND",
        userGroup: "all",
        basePoints: "20",
        multiplierType: "fixed",
        multiplierFormula: "1.5",
        badgeMultiplier: "1.0",
        isActive: true
      },
      {
        name: "Test Completion Rule",
        description: "Points for completing tests with high scores",
        conditions: [
          { id: "1", column: "event_code", operator: "eq", value: "EVT_TEST", logical: "AND" },
          { id: "2", column: "scope_level", operator: "gt", value: "8", logical: "AND" }
        ],
        actions: [{ type: "award-points", parameters: "50 * 2.0" }],
        expression: "event_code = 'EVT_TEST' AND scope_level > '8'",
        event: "EVT_TEST",
        userGroup: "managers",
        basePoints: "50",
        multiplierType: "progressive",
        multiplierFormula: "2.0",
        badgeMultiplier: "1.2",
        isActive: true
      },
      {
        name: "Admin Special Rule",
        description: "Special point calculation for admin users",
        conditions: [
          { id: "1", column: "client_code", operator: "contains", value: "admin", logical: "OR" },
          { id: "2", column: "scope_level", operator: "eq", value: "10", logical: "OR" }
        ],
        actions: [{ type: "award-points", parameters: "100 * 3.0" }],
        expression: "client_code CONTAINS 'admin' OR scope_level = '10'",
        event: "EVT_PUNCH_ACC",
        userGroup: "admins",
        basePoints: "100",
        multiplierType: "streak",
        multiplierFormula: "3.0",
        badgeMultiplier: "2.0",
        isActive: false
      }
    ];

    sampleRules.forEach(rule => {
      const id = randomUUID();
      const now = new Date();
      this.rules.set(id, {
        ...rule,
        id,
        createdAt: now,
        updatedAt: now
      });
    });
  }
}

export const storage = new MemStorage();
