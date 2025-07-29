import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Database, Search, ChevronDown, ChevronRight, GripVertical } from "lucide-react";
import type { DatabaseColumn } from "@shared/schema";

export default function DatabaseColumnsSidebar() {
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedTables, setExpandedTables] = useState<Set<string>>(new Set(["clientevent"]));

  const { data: columns, isLoading } = useQuery<DatabaseColumn[]>({
    queryKey: ["/api/database-columns"],
  });

  // Group columns by table
  const columnsByTable = columns?.reduce((acc, column) => {
    if (!acc[column.tableName]) {
      acc[column.tableName] = [];
    }
    acc[column.tableName].push(column);
    return acc;
  }, {} as Record<string, DatabaseColumn[]>) || {};

  // Filter columns based on search
  const filteredTables = Object.entries(columnsByTable).reduce((acc, [tableName, tableColumns]) => {
    const filteredColumns = tableColumns.filter(column =>
      column.columnName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      column.dataType.toLowerCase().includes(searchTerm.toLowerCase())
    );
    if (filteredColumns.length > 0) {
      acc[tableName] = filteredColumns;
    }
    return acc;
  }, {} as Record<string, DatabaseColumn[]>);

  const toggleTable = (tableName: string) => {
    const newExpanded = new Set(expandedTables);
    if (newExpanded.has(tableName)) {
      newExpanded.delete(tableName);
    } else {
      newExpanded.add(tableName);
    }
    setExpandedTables(newExpanded);
  };

  const getDataTypeColor = (dataType: string) => {
    switch (dataType) {
      case "string": return "bg-blue-100 text-blue-800";
      case "number": return "bg-green-100 text-green-800";
      case "datetime": return "bg-purple-100 text-purple-800";
      case "boolean": return "bg-yellow-100 text-yellow-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const handleColumnDragStart = (e: React.DragEvent, column: DatabaseColumn) => {
    e.dataTransfer.setData("application/json", JSON.stringify({
      type: "column",
      data: column
    }));
  };

  return (
    <div className="w-80 bg-card border-r border-border flex flex-col">
      <div className="p-4 border-b border-border">
        <h2 className="text-lg font-semibold text-card-foreground flex items-center">
          <Database className="h-5 w-5 mr-2 text-primary" />
          Database Columns
        </h2>
        <div className="mt-3 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search columns..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-8 w-full" />
                <div className="pl-4 space-y-1">
                  <Skeleton className="h-6 w-full" />
                  <Skeleton className="h-6 w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          Object.entries(filteredTables).map(([tableName, tableColumns]) => (
            <div key={tableName} className="mb-4">
              <div
                className="flex items-center justify-between p-2 bg-muted rounded-lg cursor-pointer hover:bg-muted/80 transition-colors"
                onClick={() => toggleTable(tableName)}
              >
                <span className="font-medium text-sm text-foreground">{tableName}</span>
                {expandedTables.has(tableName) ? (
                  <ChevronDown className="h-4 w-4 text-muted-foreground" />
                ) : (
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                )}
              </div>

              {expandedTables.has(tableName) && (
                <div className="mt-2 space-y-1 pl-4">
                  {tableColumns.map((column) => (
                    <div
                      key={column.id}
                      className="flex items-center justify-between p-2 bg-card border border-border rounded cursor-pointer hover:bg-accent transition-colors"
                      draggable
                      onDragStart={(e) => handleColumnDragStart(e, column)}
                    >
                      <div className="flex items-center space-x-2">
                        <GripVertical className="h-3 w-3 text-muted-foreground" />
                        <span className="text-sm font-medium">{column.columnName}</span>
                      </div>
                      <Badge className={getDataTypeColor(column.dataType)}>
                        {column.dataType}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
