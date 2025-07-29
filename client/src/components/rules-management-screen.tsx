import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Plus, Search, Edit, Trash2, Users, Globe, User } from "lucide-react";
import type { Rule } from "@shared/schema";

interface RulesManagementScreenProps {
  onCreateRule: () => void;
  onEditRule: (rule: Rule) => void;
}

export default function RulesManagementScreen({ onCreateRule, onEditRule }: RulesManagementScreenProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedGroup, setSelectedGroup] = useState("all");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: rules, isLoading } = useQuery<Rule[]>({
    queryKey: ["/api/rules"],
  });

  const deleteRuleMutation = useMutation({
    mutationFn: async (ruleId: string) => {
      await apiRequest("DELETE", `/api/rules/${ruleId}`);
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

  const updateRuleGroupMutation = useMutation({
    mutationFn: async ({ ruleId, userGroup }: { ruleId: string; userGroup: string }) => {
      const response = await apiRequest("PUT", `/api/rules/${ruleId}`, { userGroup });
      return response.json();
    },
    onSuccess: () => {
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

  const filteredRules = rules?.filter(rule => {
    const matchesSearch = rule.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         rule.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesGroup = selectedGroup === "all" || (rule as any).userGroup === selectedGroup;
    return matchesSearch && matchesGroup;
  }) || [];

  const handleDeleteRule = (ruleId: string) => {
    if (confirm("Are you sure you want to delete this rule?")) {
      deleteRuleMutation.mutate(ruleId);
    }
  };

  const handleGroupChange = (ruleId: string, newGroup: string) => {
    updateRuleGroupMutation.mutate({ ruleId, userGroup: newGroup });
  };

  const getUserGroupIcon = (userGroup: string) => {
    switch (userGroup) {
      case "all": return <Globe className="h-4 w-4" />;
      case "admins": return <Users className="h-4 w-4" />;
      case "managers": return <Users className="h-4 w-4" />;
      default: return <User className="h-4 w-4" />;
    }
  };

  const getUserGroupColor = (userGroup: string) => {
    switch (userGroup) {
      case "all": return "bg-blue-100 text-blue-800";
      case "admins": return "bg-red-100 text-red-800";
      case "managers": return "bg-green-100 text-green-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-8 px-4">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Rules Management</h1>
            <p className="text-gray-600 mt-2">Create, edit and manage your business rules</p>
          </div>
          <Button 
            onClick={onCreateRule}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            <Plus className="h-4 w-4 mr-2" />
            Create Rule
          </Button>
        </div>

        {/* Filters */}
        <div className="flex items-center space-x-4 mb-6">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              type="text"
              placeholder="Search rules..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={selectedGroup} onValueChange={setSelectedGroup}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Filter by group" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Groups</SelectItem>
              <SelectItem value="all">Everyone</SelectItem>
              <SelectItem value="admins">Admins</SelectItem>
              <SelectItem value="managers">Managers</SelectItem>
              <SelectItem value="team-leads">Team Leads</SelectItem>
              <SelectItem value="individual">Individual</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Rules Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-3 bg-gray-200 rounded w-full"></div>
              </CardHeader>
              <CardContent>
                <div className="h-20 bg-gray-200 rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredRules.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            <Plus className="h-16 w-16 mx-auto" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No rules found</h3>
          <p className="text-gray-600 mb-4">
            {searchTerm || selectedGroup !== "all" 
              ? "Try adjusting your search or filter criteria" 
              : "Get started by creating your first rule"}
          </p>
          <Button onClick={onCreateRule} className="bg-blue-600 hover:bg-blue-700 text-white">
            <Plus className="h-4 w-4 mr-2" />
            Create Your First Rule
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRules.map((rule) => (
            <Card key={rule.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 mb-2">{rule.name}</h3>
                    <p className="text-sm text-gray-600 line-clamp-2">
                      {rule.description || "No description provided"}
                    </p>
                  </div>
                  <Badge 
                    variant={rule.isActive ? "default" : "secondary"}
                    className={rule.isActive ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}
                  >
                    {rule.isActive ? "Active" : "Inactive"}
                  </Badge>
                </div>
              </CardHeader>
              
              <CardContent>
                <div className="space-y-4">
                  {/* Rule Expression Preview */}
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs font-medium text-gray-600 mb-1">Rule Expression</p>
                    <code className="text-xs text-gray-800 font-mono">
                      {rule.expression || "No expression defined"}
                    </code>
                  </div>

                  {/* User Group Assignment */}
                  <div>
                    <p className="text-xs font-medium text-gray-600 mb-2">Assigned To</p>
                    <Select
                      value={(rule as any).userGroup || "all"}
                      onValueChange={(value) => handleGroupChange(rule.id, value)}
                    >
                      <SelectTrigger className="w-full h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">
                          <div className="flex items-center">
                            <Globe className="h-3 w-3 mr-2" />
                            Everyone
                          </div>
                        </SelectItem>
                        <SelectItem value="admins">
                          <div className="flex items-center">
                            <Users className="h-3 w-3 mr-2" />
                            Admins
                          </div>
                        </SelectItem>
                        <SelectItem value="managers">
                          <div className="flex items-center">
                            <Users className="h-3 w-3 mr-2" />
                            Managers
                          </div>
                        </SelectItem>
                        <SelectItem value="team-leads">
                          <div className="flex items-center">
                            <Users className="h-3 w-3 mr-2" />
                            Team Leads
                          </div>
                        </SelectItem>
                        <SelectItem value="individual">
                          <div className="flex items-center">
                            <User className="h-3 w-3 mr-2" />
                            Individual
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between pt-2 border-t border-gray-200">
                    <div className="flex items-center space-x-1">
                      <Badge className={getUserGroupColor((rule as any).userGroup || "all")}>
                        <div className="flex items-center">
                          {getUserGroupIcon((rule as any).userGroup || "all")}
                          <span className="ml-1">
                            {(rule as any).userGroup === "all" ? "Everyone" : 
                             (rule as any).userGroup || "Everyone"}
                          </span>
                        </div>
                      </Badge>
                    </div>
                    
                    <div className="flex items-center space-x-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onEditRule(rule)}
                        className="h-8 w-8 p-0"
                      >
                        <Edit className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteRule(rule.id)}
                        className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>

                  {/* Metadata */}
                  <div className="text-xs text-gray-500 pt-2 border-t border-gray-100">
                    <p>Created: {new Date(rule.createdAt!).toLocaleDateString()}</p>
                    <p>Updated: {new Date(rule.updatedAt!).toLocaleDateString()}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}