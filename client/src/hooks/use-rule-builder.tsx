import { useState, useCallback } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Rule, Condition, Action } from "@shared/schema";

export function useRuleBuilder() {
  const [conditions, setConditions] = useState<Condition[]>([
    { id: "1", column: "", operator: "", value: "", logical: "AND" }
  ]);
  const [actions, setActions] = useState<Action[]>([
    { type: "", parameters: "" }
  ]);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch rules
  const { data: rules, isLoading: rulesLoading } = useQuery<Rule[]>({
    queryKey: ["/api/rules"],
  });

  // Create rule mutation
  const createRuleMutation = useMutation({
    mutationFn: async (ruleData: any) => {
      const response = await apiRequest("POST", "/api/rules", ruleData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Rule Created",
        description: "Your rule has been created successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/rules"] });
      resetForm();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Update rule mutation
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
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Delete rule mutation
  const deleteRuleMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/rules/${id}`);
    },
    onSuccess: () => {
      toast({
        title: "Rule Deleted",
        description: "The rule has been deleted successfully.",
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

  // Test rule mutation
  const testRuleMutation = useMutation({
    mutationFn: async (ruleId: string) => {
      const response = await apiRequest("POST", `/api/rules/${ruleId}/test`);
      return response.json();
    },
    onError: (error: Error) => {
      toast({
        title: "Test Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Helper functions
  const addCondition = useCallback(() => {
    const newCondition: Condition = {
      id: Date.now().toString(),
      column: "",
      operator: "",
      value: "",
      logical: "AND"
    };
    setConditions(prev => [...prev, newCondition]);
  }, []);

  const removeCondition = useCallback((id: string) => {
    setConditions(prev => prev.filter(condition => condition.id !== id));
  }, []);

  const updateCondition = useCallback((id: string, field: keyof Condition, value: string) => {
    setConditions(prev => prev.map(condition => 
      condition.id === id ? { ...condition, [field]: value } : condition
    ));
  }, []);

  const addAction = useCallback(() => {
    setActions(prev => [...prev, { type: "", parameters: "" }]);
  }, []);

  const removeAction = useCallback((index: number) => {
    setActions(prev => prev.filter((_, i) => i !== index));
  }, []);

  const updateAction = useCallback((index: number, field: keyof Action, value: string) => {
    setActions(prev => prev.map((action, i) => 
      i === index ? { ...action, [field]: value } : action
    ));
  }, []);

  const generateExpression = useCallback((conditions: Condition[]): string => {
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
          default: operatorSymbol = operator; break;
        }

        const expression = `${column} ${operatorSymbol} '${value}'`;
        
        if (index === 0) return expression;
        return ` ${logical} ${expression}`;
      })
      .join("");
  }, []);

  const resetForm = useCallback(() => {
    setConditions([{ id: "1", column: "", operator: "", value: "", logical: "AND" }]);
    setActions([{ type: "", parameters: "" }]);
  }, []);

  const loadRule = useCallback((rule: Rule) => {
    if (rule.conditions && Array.isArray(rule.conditions)) {
      setConditions(rule.conditions as Condition[]);
    }
    if (rule.actions && Array.isArray(rule.actions)) {
      setActions(rule.actions as Action[]);
    }
  }, []);

  return {
    // State
    conditions,
    actions,
    rules,
    
    // Loading states
    rulesLoading,
    isCreating: createRuleMutation.isPending,
    isUpdating: updateRuleMutation.isPending,
    isDeleting: deleteRuleMutation.isPending,
    isTesting: testRuleMutation.isPending,
    
    // Actions
    addCondition,
    removeCondition,
    updateCondition,
    addAction,
    removeAction,
    updateAction,
    generateExpression,
    resetForm,
    loadRule,
    
    // Mutations
    createRule: createRuleMutation.mutate,
    updateRule: updateRuleMutation.mutate,
    deleteRule: deleteRuleMutation.mutate,
    testRule: testRuleMutation.mutateAsync,
  };
}
