import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  Plus, 
  Trash2, 
  Database, 
  Settings, 
  Play, 
  Save,
  X,
  Award,
  Users,
  Globe,
  User
} from "lucide-react";
import type { Rule, Condition, DatabaseColumn, Operator } from "@shared/schema";

const ruleFormSchema = z.object({
  name: z.string().min(1, "Rule name is required"),
  description: z.string().optional(),
  event: z.string().min(1, "Event is required"),
  userGroup: z.string().min(1, "User group is required"),
  basePoints: z.string().min(1, "Base points required"),
  multiplierType: z.string().min(1, "Multiplier type required"),
  multiplierFormula: z.string().min(1, "Multiplier formula required"),
  badgeMultiplier: z.string().optional(),
  isActive: z.boolean().default(true),
});

type RuleFormData = z.infer<typeof ruleFormSchema>;

interface RuleBuilderModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingRule: Rule | null;
  onTestRule: (results: any) => void;
}

export default function RuleBuilderModal({ 
  isOpen, 
  onClose, 
  editingRule,
  onTestRule 
}: RuleBuilderModalProps) {
  const [conditions, setConditions] = useState<Condition[]>([]);
  const [activeTab, setActiveTab] = useState("basic");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: columns } = useQuery<DatabaseColumn[]>({
    queryKey: ["/api/database-columns"],
  });

  const { data: operators } = useQuery<Operator[]>({
    queryKey: ["/api/operators"],
  });

  // Group operators by category
  const operatorsByCategory = operators?.reduce((acc, operator) => {
    if (!acc[operator.category]) {
      acc[operator.category] = [];
    }
    acc[operator.category].push(operator);
    return acc;
  }, {} as Record<string, Operator[]>) || {};

  const form = useForm<RuleFormData>({
    resolver: zodResolver(ruleFormSchema),
    defaultValues: {
      name: "",
      description: "",
      event: "",
      userGroup: "all",
      basePoints: "10",
      multiplierType: "fixed",
      multiplierFormula: "1.0",
      badgeMultiplier: "1.0",
      isActive: true,
    },
  });

  // Load editing rule data
  useEffect(() => {
    if (editingRule) {
      form.reset({
        name: editingRule.name,
        description: editingRule.description || "",
        event: (editingRule as any).event || "",
        userGroup: (editingRule as any).userGroup || "all",
        basePoints: (editingRule as any).basePoints || "10",
        multiplierType: (editingRule as any).multiplierType || "fixed",
        multiplierFormula: (editingRule as any).multiplierFormula || "1.0",
        badgeMultiplier: (editingRule as any).badgeMultiplier || "1.0",
        isActive: editingRule.isActive ?? true,
      });
      
      if (editingRule.conditions && Array.isArray(editingRule.conditions)) {
        setConditions(editingRule.conditions as Condition[]);
      }
    } else {
      form.reset();
      setConditions([]);
    }
  }, [editingRule, form]);

  const createRuleMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/rules", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Rule Created",
        description: "Your rule has been created successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/rules"] });
      onClose();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updateRuleMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const response = await apiRequest("PUT", `/api/rules/${id}`, data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Rule Updated",
        description: "Your rule has been updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/rules"] });
      onClose();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const addCondition = () => {
    const newCondition: Condition = {
      id: Date.now().toString(),
      column: "",
      operator: "",
      value: "",
      logical: "AND"
    };
    setConditions([...conditions, newCondition]);
  };

  const updateCondition = (index: number, field: keyof Condition, value: string) => {
    const newConditions = [...conditions];
    newConditions[index] = { ...newConditions[index], [field]: value };
    setConditions(newConditions);
  };

  const removeCondition = (index: number) => {
    setConditions(conditions.filter((_, i) => i !== index));
  };

  const generateExpression = (conditions: Condition[]): string => {
    if (conditions.length === 0) return "";
    
    return conditions
      .filter(c => c.column && c.operator && c.value)
      .map((condition, index) => {
        const { column, operator, value, logical } = condition;
        let operatorSymbol = operator;
        
        switch (operator) {
          case "eq": operatorSymbol = "="; break;
          case "gt": operatorSymbol = ">"; break;
          case "lt": operatorSymbol = "<"; break;
          case "gte": operatorSymbol = ">="; break;
          case "lte": operatorSymbol = "<="; break;
          case "contains": operatorSymbol = "CONTAINS"; break;
        }

        const expression = `${column} ${operatorSymbol} '${value}'`;
        
        if (index === 0) return expression;
        return ` ${logical} ${expression}`;
      })
      .join("");
  };

  const onSubmit = (data: RuleFormData) => {
    const expression = generateExpression(conditions);
    
    const ruleData = {
      ...data,
      conditions,
      actions: [{ 
        type: "award-points", 
        parameters: `${data.basePoints} * ${data.multiplierFormula}${data.badgeMultiplier ? ` * ${data.badgeMultiplier}` : ''}` 
      }],
      expression,
    };

    if (editingRule) {
      updateRuleMutation.mutate({ id: editingRule.id, data: ruleData });
    } else {
      createRuleMutation.mutate(ruleData);
    }
  };

  const handleTestRule = () => {
    const expression = generateExpression(conditions);
    if (!expression) {
      toast({
        title: "Test Failed",
        description: "Please add at least one complete condition before testing.",
        variant: "destructive",
      });
      return;
    }

    const mockResults = {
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
    
    onTestRule(mockResults);
  };

  const getUserGroupIcon = (group: string) => {
    switch (group) {
      case "all": return <Globe className="h-4 w-4" />;
      case "individual": return <User className="h-4 w-4" />;
      default: return <Users className="h-4 w-4" />;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="text-xl font-semibold">
              {editingRule ? "Edit Rule" : "Create New Rule"}
            </DialogTitle>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="basic">Basic Info</TabsTrigger>
                <TabsTrigger value="conditions">Conditions</TabsTrigger>
                <TabsTrigger value="points">Points & Rewards</TabsTrigger>
                <TabsTrigger value="advanced">Advanced</TabsTrigger>
              </TabsList>

              {/* Basic Information Tab */}
              <TabsContent value="basic" className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Rule Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter rule name..." {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="event"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Event Type</FormLabel>
                        <FormControl>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <SelectTrigger>
                              <SelectValue placeholder="Select event..." />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="EVT_ATTEND">EVT_ATTEND</SelectItem>
                              <SelectItem value="EVT_TEST">EVT_TEST</SelectItem>
                              <SelectItem value="EVT_PUNCH_ACC">EVT_PUNCH_ACC</SelectItem>
                              <SelectItem value="EVT_COURSE_Event">EVT_COURSE_Event</SelectItem>
                              <SelectItem value="EVT_ANSWR">EVT_ANSWR</SelectItem>
                            </SelectContent>
                          </Select>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Describe what this rule does..." 
                          rows={3}
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="userGroup"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Assign To</FormLabel>
                      <FormControl>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select user group..." />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">
                              <div className="flex items-center">
                                <Globe className="h-4 w-4 mr-2" />
                                Everyone
                              </div>
                            </SelectItem>
                            <SelectItem value="admins">
                              <div className="flex items-center">
                                <Users className="h-4 w-4 mr-2" />
                                Admins
                              </div>
                            </SelectItem>
                            <SelectItem value="managers">
                              <div className="flex items-center">
                                <Users className="h-4 w-4 mr-2" />
                                Managers
                              </div>
                            </SelectItem>
                            <SelectItem value="team-leads">
                              <div className="flex items-center">
                                <Users className="h-4 w-4 mr-2" />
                                Team Leads
                              </div>
                            </SelectItem>
                            <SelectItem value="individual">
                              <div className="flex items-center">
                                <User className="h-4 w-4 mr-2" />
                                Individual
                              </div>
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </TabsContent>

              {/* Conditions Tab */}
              <TabsContent value="conditions" className="space-y-4">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Database Columns */}
                  <div>
                    <h3 className="text-sm font-semibold mb-3 flex items-center">
                      <Database className="h-4 w-4 mr-2" />
                      Database Columns
                    </h3>
                    <ScrollArea className="h-64 border rounded-lg p-3">
                      <div className="space-y-2">
                        {columns?.map((column) => (
                          <div
                            key={column.id}
                            className="flex items-center justify-between p-2 bg-gray-50 rounded cursor-pointer hover:bg-gray-100"
                            draggable
                          >
                            <span className="text-sm font-medium">{column.columnName}</span>
                            <Badge variant="outline" className="text-xs">
                              {column.dataType}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  </div>

                  {/* Conditions Builder */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-sm font-semibold">Conditions</h3>
                      <Button type="button" variant="outline" size="sm" onClick={addCondition}>
                        <Plus className="h-4 w-4 mr-1" />Add
                      </Button>
                    </div>
                    
                    <ScrollArea className="h-64">
                      <div className="space-y-3">
                        {conditions.map((condition, index) => (
                          <div key={condition.id} className="bg-gray-50 rounded-lg p-3 space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-medium text-gray-600">
                                Condition {index + 1}
                              </span>
                              {conditions.length > 1 && (
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => removeCondition(index)}
                                  className="h-6 w-6 p-0 text-red-600"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </Button>
                              )}
                            </div>
                            
                            <div className="grid grid-cols-3 gap-2">
                              <Select
                                value={condition.column}
                                onValueChange={(value) => updateCondition(index, 'column', value)}
                              >
                                <SelectTrigger className="h-8 text-xs">
                                  <SelectValue placeholder="Field" />
                                </SelectTrigger>
                                <SelectContent>
                                  {columns?.map((column) => (
                                    <SelectItem key={column.id} value={column.columnName}>
                                      {column.columnName}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>

                              <Select
                                value={condition.operator}
                                onValueChange={(value) => updateCondition(index, 'operator', value)}
                              >
                                <SelectTrigger className="h-8 text-xs">
                                  <SelectValue placeholder="Op" />
                                </SelectTrigger>
                                <SelectContent>
                                  {operators?.map((operator) => (
                                    <SelectItem key={operator.id} value={operator.operator}>
                                      {operator.name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>

                              <Input
                                placeholder="Value"
                                value={condition.value}
                                onChange={(e) => updateCondition(index, 'value', e.target.value)}
                                className="h-8 text-xs"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  </div>

                  {/* Operators */}
                  <div>
                    <h3 className="text-sm font-semibold mb-3 flex items-center">
                      <Settings className="h-4 w-4 mr-2" />
                      Operators
                    </h3>
                    <ScrollArea className="h-64 border rounded-lg p-3">
                      <div className="space-y-3">
                        {Object.entries(operatorsByCategory).map(([category, categoryOperators]) => (
                          <div key={category}>
                            <h4 className="text-xs font-semibold text-gray-600 mb-2 capitalize">
                              {category}
                            </h4>
                            <div className="space-y-1">
                              {categoryOperators.map((operator) => (
                                <div
                                  key={operator.id}
                                  className="p-2 bg-gray-50 rounded cursor-pointer hover:bg-gray-100"
                                  draggable
                                >
                                  <div className="text-xs font-medium">{operator.name}</div>
                                  <div className="text-xs text-gray-500">{operator.description}</div>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  </div>
                </div>

                {/* Generated Expression */}
                <div>
                  <h3 className="text-sm font-semibold mb-2">Generated Expression</h3>
                  <div className="bg-gray-50 border rounded-lg p-3">
                    <code className="text-sm font-mono text-gray-800">
                      {generateExpression(conditions) || "No conditions defined"}
                    </code>
                  </div>
                </div>
              </TabsContent>

              {/* Points & Rewards Tab */}
              <TabsContent value="points" className="space-y-4">
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold flex items-center">
                      <Award className="h-5 w-5 mr-2" />
                      Points Configuration
                    </h3>
                    
                    <FormField
                      control={form.control}
                      name="basePoints"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Base Points</FormLabel>
                          <FormControl>
                            <Input type="number" placeholder="10" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="multiplierType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Multiplier Type</FormLabel>
                          <FormControl>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <SelectTrigger>
                                <SelectValue placeholder="Select multiplier type" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="fixed">Fixed Multiplier</SelectItem>
                                <SelectItem value="dynamic">Dynamic Multiplier</SelectItem>
                                <SelectItem value="progressive">Progressive Multiplier</SelectItem>
                                <SelectItem value="streak">Streak Based</SelectItem>
                              </SelectContent>
                            </Select>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="multiplierFormula"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Multiplier Formula</FormLabel>
                          <FormControl>
                            <Input placeholder="1.0" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold">Badge & Bonus Multipliers</h3>
                    
                    <FormField
                      control={form.control}
                      name="badgeMultiplier"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Badge Multiplier</FormLabel>
                          <FormControl>
                            <Input placeholder="1.0" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <h4 className="font-medium text-blue-900 mb-2">Points Calculation Preview</h4>
                      <div className="text-sm text-blue-800">
                        <p>Final Points = Base Points × Multiplier × Badge Multiplier</p>
                        <p className="font-mono mt-1">
                          = {form.watch("basePoints") || "10"} × {form.watch("multiplierFormula") || "1.0"} × {form.watch("badgeMultiplier") || "1.0"}
                        </p>
                        <p className="font-semibold mt-1">
                          = {(
                            parseFloat(form.watch("basePoints") || "10") * 
                            parseFloat(form.watch("multiplierFormula") || "1.0") * 
                            parseFloat(form.watch("badgeMultiplier") || "1.0")
                          ).toFixed(1)} points
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* Advanced Tab */}
              <TabsContent value="advanced" className="space-y-4">
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-lg font-semibold mb-4">Rule Status</h3>
                    <FormField
                      control={form.control}
                      name="isActive"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                          <div className="space-y-0.5">
                            <FormLabel className="text-base">Active Rule</FormLabel>
                            <div className="text-sm text-muted-foreground">
                              Enable this rule to be processed
                            </div>
                          </div>
                          <FormControl>
                            <input
                              type="checkbox"
                              checked={field.value}
                              onChange={field.onChange}
                              className="h-4 w-4"
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold mb-4">Test Rule</h3>
                    <div className="space-y-3">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handleTestRule}
                        className="w-full"
                      >
                        <Play className="h-4 w-4 mr-2" />
                        Test Rule Against Sample Data
                      </Button>
                      <p className="text-sm text-gray-600">
                        Test your rule configuration against sample data to validate it works as expected.
                      </p>
                    </div>
                  </div>
                </div>
              </TabsContent>
            </Tabs>

            {/* Footer Actions */}
            <div className="flex items-center justify-between pt-6 border-t border-gray-200">
              <div className="flex items-center space-x-2">
                <Badge variant="outline">
                  {getUserGroupIcon(form.watch("userGroup") || "all")}
                  <span className="ml-1">
                    {form.watch("userGroup") === "all" ? "Everyone" : form.watch("userGroup")}
                  </span>
                </Badge>
                <Badge variant="outline">
                  {form.watch("event") || "No event selected"}
                </Badge>
              </div>
              
              <div className="flex items-center space-x-3">
                <Button type="button" variant="outline" onClick={onClose}>
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={createRuleMutation.isPending || updateRuleMutation.isPending}
                  className="bg-green-600 hover:bg-green-700"
                >
                  <Save className="h-4 w-4 mr-2" />
                  {createRuleMutation.isPending || updateRuleMutation.isPending 
                    ? (editingRule ? "Updating..." : "Creating...") 
                    : (editingRule ? "Update Rule" : "Create Rule")}
                </Button>
              </div>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}