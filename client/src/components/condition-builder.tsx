import { useQuery } from "@tanstack/react-query";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import type { Condition, DatabaseColumn, Operator } from "@shared/schema";

interface ConditionBuilderProps {
  conditions: Condition[];
  onConditionsChange: (conditions: Condition[]) => void;
}

export default function ConditionBuilder({ conditions, onConditionsChange }: ConditionBuilderProps) {
  const { data: columns } = useQuery<DatabaseColumn[]>({
    queryKey: ["/api/database-columns"],
  });

  const { data: operators } = useQuery<Operator[]>({
    queryKey: ["/api/operators"],
  });

  const updateCondition = (index: number, field: keyof Condition, value: string) => {
    const newConditions = [...conditions];
    newConditions[index] = { ...newConditions[index], [field]: value };
    onConditionsChange(newConditions);
  };

  const removeCondition = (index: number) => {
    if (conditions.length > 1) {
      const newConditions = conditions.filter((_, i) => i !== index);
      onConditionsChange(newConditions);
    }
  };

  const handleDrop = (e: React.DragEvent, index: number, field: 'column' | 'operator') => {
    e.preventDefault();
    
    try {
      const dragData = JSON.parse(e.dataTransfer.getData("application/json"));
      
      if (field === 'column' && dragData.type === 'column') {
        updateCondition(index, 'column', dragData.data.columnName);
      } else if (field === 'operator' && dragData.type === 'operator') {
        updateCondition(index, 'operator', dragData.data.operator);
      }
    } catch (error) {
      console.error("Error handling drop:", error);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  return (
    <div className="space-y-3">
      {conditions.map((condition, index) => (
        <div key={condition.id} className="bg-card border border-border rounded-lg p-4 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-muted-foreground">
              Condition {index + 1}
            </span>
            <div className="flex items-center space-x-2">
              {index > 0 && (
                <Select
                  value={condition.logical}
                  onValueChange={(value) => updateCondition(index, 'logical', value as "AND" | "OR")}
                >
                  <SelectTrigger className="w-20 h-7 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="AND">AND</SelectItem>
                    <SelectItem value="OR">OR</SelectItem>
                  </SelectContent>
                </Select>
              )}
              {conditions.length > 1 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeCondition(index)}
                  className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {/* Column Selection */}
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">
                Column
              </label>
              <div
                onDrop={(e) => handleDrop(e, index, 'column')}
                onDragOver={handleDragOver}
                className="relative"
              >
                <Select
                  value={condition.column}
                  onValueChange={(value) => updateCondition(index, 'column', value)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select column..." />
                  </SelectTrigger>
                  <SelectContent>
                    {columns?.map((column) => (
                      <SelectItem key={column.id} value={column.columnName}>
                        {column.columnName} ({column.dataType})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {!condition.column && (
                  <div className="absolute inset-0 bg-blue-500/10 border-2 border-dashed border-blue-300 rounded flex items-center justify-center pointer-events-none">
                    <span className="text-xs text-blue-600">Drop column here</span>
                  </div>
                )}
              </div>
            </div>

            {/* Operator Selection */}
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">
                Operator
              </label>
              <div
                onDrop={(e) => handleDrop(e, index, 'operator')}
                onDragOver={handleDragOver}
                className="relative"
              >
                <Select
                  value={condition.operator}
                  onValueChange={(value) => updateCondition(index, 'operator', value)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select operator..." />
                  </SelectTrigger>
                  <SelectContent>
                    {operators?.map((operator) => (
                      <SelectItem key={operator.id} value={operator.operator}>
                        {operator.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {!condition.operator && (
                  <div className="absolute inset-0 bg-green-500/10 border-2 border-dashed border-green-300 rounded flex items-center justify-center pointer-events-none">
                    <span className="text-xs text-green-600">Drop operator here</span>
                  </div>
                )}
              </div>
            </div>

            {/* Value Input */}
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1">
                Value
              </label>
              <Input
                type="text"
                placeholder="Enter value..."
                value={condition.value}
                onChange={(e) => updateCondition(index, 'value', e.target.value)}
                className="w-full"
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
