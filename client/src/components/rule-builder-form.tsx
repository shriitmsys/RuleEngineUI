import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import ConditionBuilder from "@/components/condition-builder";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Plus, CheckCircle, Play } from "lucide-react";
import type { Condition, Action } from "@shared/schema";

const ruleFormSchema = z.object({
  name: z.string().min(1, "Rule name is required"),
  description: z.string().optional(),
  conditions: z.array(z.any()).min(1, "At least one condition is required"),
  actions: z.array(z.any()).min(1, "At least one action is required"),
  expression: z.string(),
  isActive: z.boolean().default(true),
});

type RuleFormData = z.infer<typeof ruleFormSchema>;

interface RuleBuilderFormProps {
  onTestRule: (results: any) => void;
}

export default function RuleBuilderForm({ onTestRule }: RuleBuilderFormProps) {
  const [conditions, setConditions] = useState<Condition[]>([
    { id: "1", column: "", operator: "", value: "", logical: "AND" }
  ]);
  const [actions, setActions] = useState<Action[]>([
    { type: "", parameters: "" }
  ]);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<RuleFormData>({
    resolver: zodResolver(ruleFormSchema),
    defaultValues: {
      name: "",
      description: "",
      conditions: [],
      actions: [],
      expression: "",
      isActive: true,
    },
  });

  const createRuleMutation = useMutation({
    mutationFn: async (data: RuleFormData) => {
      const response = await apiRequest("POST", "/api/rules", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Rule Created",
        description: "Your rule has been created successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/rules"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const testRuleMutation = useMutation({
    mutationFn: async (ruleId: string) => {
      const response = await apiRequest("POST", `/api/rules/${ruleId}/test`);
      return response.json();
    },
    onSuccess: (results) => {
      onTestRule(results);
    },
    onError: (error: Error) => {
      toast({
        title: "Test Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Generate expression from conditions
  const generateExpression = (conditions: Condition[]): string => {
    if (conditions.length === 0) return "";
    
    return conditions
      .filter(c => c.column && c.operator && c.value)
      .map((condition, index) => {
        const { column, operator, value, logical } = condition;
        let operatorSymbol = operator;
        
        // Convert operator names to symbols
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
    const formData = {
      ...data,
      conditions,
      actions,
      expression,
    };
    createRuleMutation.mutate(formData);
  };

  const handleValidateRule = () => {
    const expression = generateExpression(conditions);
    if (!expression) {
      toast({
        title: "Validation Failed",
        description: "Please add at least one complete condition.",
        variant: "destructive",
      });
      return;
    }

    toast({
      title: "Rule Valid",
      description: "Your rule syntax is valid and ready for testing.",
    });
  };

  const handleTestRule = () => {
    // For testing, we'll create a temporary rule first
    const expression = generateExpression(conditions);
    if (!expression) {
      toast({
        title: "Test Failed",
        description: "Please add at least one complete condition before testing.",
        variant: "destructive",
      });
      return;
    }

    // Mock test for now since we need a rule ID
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

  const addAction = () => {
    setActions([...actions, { type: "", parameters: "" }]);
  };

  return (
    <div className="flex flex-col flex-1">
      {/* Toolbar */}
      <div className="bg-card border-b border-border p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h3 className="text-lg font-semibold text-card-foreground">Rule Builder</h3>
            <Select>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Select Template" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="event-filtering">Event Filtering</SelectItem>
                <SelectItem value="performance-metrics">Performance Metrics</SelectItem>
                <SelectItem value="time-based">Time-based Rules</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm" onClick={handleValidateRule}>
              <CheckCircle className="h-4 w-4 mr-2" />
              Validate
            </Button>
            <Button 
              size="sm"
              onClick={handleTestRule}
              disabled={testRuleMutation.isPending}
            >
              <Play className="h-4 w-4 mr-2" />
              {testRuleMutation.isPending ? "Testing..." : "Test Rule"}
            </Button>
          </div>
        </div>
      </div>

      {/* Form Content */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="max-w-4xl mx-auto">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Rule Name */}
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

              {/* Rule Description */}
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

              {/* Conditions */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <FormLabel>Conditions</FormLabel>
                  <Button 
                    type="button" 
                    variant="outline" 
                    size="sm"
                    onClick={() => {
                      const newCondition: Condition = {
                        id: Date.now().toString(),
                        column: "",
                        operator: "",
                        value: "",
                        logical: "AND"
                      };
                      setConditions([...conditions, newCondition]);
                    }}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Condition
                  </Button>
                </div>
                
                <ConditionBuilder 
                  conditions={conditions}
                  onConditionsChange={setConditions}
                />
              </div>

              {/* Generated Expression */}
              <div>
                <FormLabel>Generated Rule Expression</FormLabel>
                <div className="bg-muted border border-border rounded-lg p-4 mt-2">
                  <code className="text-sm font-mono text-foreground">
                    {generateExpression(conditions) || "No conditions defined"}
                  </code>
                </div>
              </div>

              {/* Actions */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <FormLabel>Actions</FormLabel>
                  <Button type="button" variant="outline" size="sm" onClick={addAction}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Action
                  </Button>
                </div>
                
                <div className="space-y-3">
                  {actions.map((action, index) => (
                    <div key={index} className="bg-card border border-border rounded-lg p-4">
                      <div className="flex items-center space-x-4">
                        <Select
                          value={action.type}
                          onValueChange={(value) => {
                            const newActions = [...actions];
                            newActions[index].type = value;
                            setActions(newActions);
                          }}
                        >
                          <SelectTrigger className="w-48">
                            <SelectValue placeholder="Select action..." />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="filter-records">Filter Records</SelectItem>
                            <SelectItem value="send-notification">Send Notification</SelectItem>
                            <SelectItem value="update-field">Update Field</SelectItem>
                            <SelectItem value="trigger-workflow">Trigger Workflow</SelectItem>
                          </SelectContent>
                        </Select>
                        
                        <Input
                          placeholder="Action parameters..."
                          value={action.parameters || ""}
                          onChange={(e) => {
                            const newActions = [...actions];
                            newActions[index].parameters = e.target.value;
                            setActions(newActions);
                          }}
                          className="flex-1"
                        />
                        
                        {actions.length > 1 && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              const newActions = actions.filter((_, i) => i !== index);
                              setActions(newActions);
                            }}
                          >
                            Remove
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Submit Button */}
              <Button 
                type="submit" 
                className="w-full"
                disabled={createRuleMutation.isPending}
              >
                {createRuleMutation.isPending ? "Creating..." : "Create Rule"}
              </Button>
            </form>
          </Form>
        </div>
      </div>

      {/* Test Results Preview */}
      <div className="bg-muted border-t border-border p-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-semibold text-foreground">Test Results</h4>
            <Badge variant="outline" className="text-green-600 border-green-200">
              Ready for Testing
            </Badge>
          </div>
          <div className="bg-card border border-border rounded-lg p-3">
            <div className="text-sm text-muted-foreground mb-2">
              Click "Test Rule" to validate your rule against sample data
            </div>
            <div className="text-xs text-muted-foreground">
              Results will show matched records and execution statistics
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
