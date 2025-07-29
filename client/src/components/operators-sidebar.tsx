import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Settings, Search, Equal, GitBranch, Clock, BarChart3, Puzzle, TrendingUp } from "lucide-react";
import type { Operator } from "@shared/schema";

const categoryIcons = {
  comparison: Equal,
  logical: GitBranch,
  arithmetic: TrendingUp,
  time: Clock,
  aggregation: BarChart3,
  custom: Puzzle,
  windowing: TrendingUp,
};

const categoryColors = {
  comparison: "bg-blue-50 border-blue-200 hover:bg-blue-100",
  logical: "bg-green-50 border-green-200 hover:bg-green-100",
  arithmetic: "bg-yellow-50 border-yellow-200 hover:bg-yellow-100",
  time: "bg-purple-50 border-purple-200 hover:bg-purple-100",
  aggregation: "bg-orange-50 border-orange-200 hover:bg-orange-100",
  custom: "bg-red-50 border-red-200 hover:bg-red-100",
  windowing: "bg-indigo-50 border-indigo-200 hover:bg-indigo-100",
};

export default function OperatorsSidebar() {
  const [searchTerm, setSearchTerm] = useState("");

  const { data: operators, isLoading } = useQuery<Operator[]>({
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

  // Filter operators based on search
  const filteredOperators = operators?.filter(operator =>
    operator.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    operator.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    operator.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredOperatorsByCategory = filteredOperators?.reduce((acc, operator) => {
    if (!acc[operator.category]) {
      acc[operator.category] = [];
    }
    acc[operator.category].push(operator);
    return acc;
  }, {} as Record<string, Operator[]>) || {};

  const handleOperatorDragStart = (e: React.DragEvent, operator: Operator) => {
    e.dataTransfer.setData("application/json", JSON.stringify({
      type: "operator",
      data: operator
    }));
  };

  return (
    <div className="w-80 bg-card border-l border-border flex flex-col">
      <div className="p-4 border-b border-border">
        <h2 className="text-lg font-semibold text-card-foreground flex items-center">
          <Settings className="h-5 w-5 mr-2 text-primary" />
          Operators
        </h2>
        <div className="mt-3 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search operators..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {isLoading ? (
          <div className="space-y-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-6 w-32" />
                <div className="space-y-1">
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          Object.entries(filteredOperatorsByCategory).map(([category, categoryOperators]) => {
            const IconComponent = categoryIcons[category as keyof typeof categoryIcons] || Settings;
            const colorClass = categoryColors[category as keyof typeof categoryColors] || "bg-gray-50 border-gray-200 hover:bg-gray-100";

            return (
              <div key={category} className="mb-6">
                <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center capitalize">
                  <IconComponent className="h-4 w-4 mr-2 text-primary" />
                  {category}
                </h3>
                <div className="space-y-2">
                  {categoryOperators.map((operator) => (
                    <div
                      key={operator.id}
                      className={`p-2 border rounded cursor-pointer transition-colors ${colorClass}`}
                      draggable
                      onDragStart={(e) => handleOperatorDragStart(e, operator)}
                    >
                      <div className="text-sm font-medium">{operator.name}</div>
                      <div className="text-xs text-muted-foreground">{operator.description}</div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
