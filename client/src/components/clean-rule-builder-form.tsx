import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Plus } from "lucide-react";
import type { Condition, DatabaseColumn, Operator } from "@shared/schema";

const ruleFormSchema = z.object({
  event: z.string().min(1, "Event is required"),
  basePoints: z.string().min(1, "Base points required"),
  multiplierType: z.string().min(1, "Multiplier type required"),
  multiplierFormula: z.string().min(1, "Multiplier formula required"),
});

type RuleFormData = z.infer<typeof ruleFormSchema>;

interface CleanRuleBuilderFormProps {
  onTestRule: (results: any) => void;
}

export default function CleanRuleBuilderForm({ onTestRule }: CleanRuleBuilderFormProps) {
  const [conditions, setConditions] = useState<Condition[]>([]);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: columns } = useQuery<DatabaseColumn[]>({
    queryKey: ["/api/database-columns"],
  });

  const { data: operators } = useQuery<Operator[]>({
    queryKey: ["/api/operators"],
  });

  const form = useForm<RuleFormData>({
    resolver: zodResolver(ruleFormSchema),
    defaultValues: {
      event: "",
      basePoints: "10",
      multiplierType: "",
      multiplierFormula: "1.0",
    },
  });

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

  const onSubmit = (data: RuleFormData) => {
    const ruleData = {
      name: `Rule for ${data.event}`,
      description: `Points rule with ${data.basePoints} base points and ${data.multiplierType} multiplier`,
      conditions: conditions,
      actions: [{ type: "award-points", parameters: `${data.basePoints} * ${data.multiplierFormula}` }],
      expression: conditions.map(c => `${c.column} ${c.operator} '${c.value}'`).join(' AND '),
      isActive: true,
    };
    createRuleMutation.mutate(ruleData);
  };

  const handleSubmitRule = () => {
    const data = form.getValues();
    if (!data.event) {
      toast({
        title: "Validation Error",
        description: "Please select an event first.",
        variant: "destructive",
      });
      return;
    }
    onSubmit(data);
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
      <div className="text-center mb-8">
        <h1 className="text-2xl font-semibold text-gray-900 mb-2">Create Rule</h1>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          {/* Event Selection */}
          <div className="text-center">
            <FormField
              control={form.control}
              name="event"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base font-medium text-gray-900">Event</FormLabel>
                  <FormControl>
                    <div className="max-w-md mx-auto">
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="-- Select Event --" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="EVT_ATTEND">EVT_ATTEND</SelectItem>
                          <SelectItem value="EVT_TEST">EVT_TEST</SelectItem>
                          <SelectItem value="EVT_PUNCH_ACC">EVT_PUNCH_ACC</SelectItem>
                          <SelectItem value="EVT_COURSE_Event">EVT_COURSE_Event</SelectItem>
                          <SelectItem value="EVT_ANSWR">EVT_ANSWR</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {/* Two Column Layout */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Conditions Section */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900 text-center">Conditions</h3>
              
              <div className="space-y-3">
                {conditions.map((condition, index) => (
                  <div key={condition.id} className="bg-gray-50 rounded-lg p-4 space-y-3">
                    <div className="grid grid-cols-3 gap-2">
                      <Select
                        value={condition.column}
                        onValueChange={(value) => updateCondition(index, 'column', value)}
                      >
                        <SelectTrigger>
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
                        <SelectTrigger>
                          <SelectValue placeholder="Operator" />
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
                      />
                    </div>
                    
                    {conditions.length > 1 && (
                      <div className="text-center">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeCondition(index)}
                          className="text-red-600 hover:text-red-700"
                        >
                          Remove Condition
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="text-center">
                <Button
                  type="button"
                  variant="outline"
                  onClick={addCondition}
                  className="w-full bg-blue-50 text-blue-600 border-blue-200 hover:bg-blue-100"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Condition
                </Button>
              </div>
            </div>

            {/* Points & Multiplier Section */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900 text-center">Points & Multiplier</h3>
              
              <div className="space-y-4">
                <div>
                  <FormField
                    control={form.control}
                    name="basePoints"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium text-gray-700">Base Points</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="10"
                            {...field}
                            className="text-center"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div>
                  <FormField
                    control={form.control}
                    name="multiplierType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium text-gray-700">Multiplier Type</FormLabel>
                        <FormControl>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <SelectTrigger>
                              <SelectValue placeholder="Fixed Multiplier" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="fixed">Fixed Multiplier</SelectItem>
                              <SelectItem value="dynamic">Dynamic Multiplier</SelectItem>
                              <SelectItem value="progressive">Progressive Multiplier</SelectItem>
                            </SelectContent>
                          </Select>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div>
                  <FormField
                    control={form.control}
                    name="multiplierFormula"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium text-gray-700">Multiplier Formula</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="1.0"
                            {...field}
                            className="text-center"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="text-center pt-6">
            <Button
              type="button"
              onClick={handleSubmitRule}
              disabled={createRuleMutation.isPending}
              className="bg-green-600 hover:bg-green-700 text-white px-8 py-2 rounded-lg font-medium"
            >
              {createRuleMutation.isPending ? "Creating..." : "Submit Rule"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}