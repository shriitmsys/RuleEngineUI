import { useState } from "react";
import DatabaseColumnsSidebar from "@/components/database-columns-sidebar";
import OperatorsSidebar from "@/components/operators-sidebar";
import RuleBuilderForm from "@/components/rule-builder-form";
import TestResultsModal from "@/components/test-results-modal";
import { Button } from "@/components/ui/button";
import { Save, FolderOpen, Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function RuleBuilder() {
  const [isTestModalOpen, setIsTestModalOpen] = useState(false);
  const [testResults, setTestResults] = useState(null);
  const { toast } = useToast();

  const handleSaveRule = () => {
    toast({
      title: "Rule Saved",
      description: "Your rule has been saved successfully.",
    });
  };

  const handleLoadRule = () => {
    toast({
      title: "Load Rule",
      description: "Feature coming soon - load existing rules.",
    });
  };

  const handleExportRule = () => {
    toast({
      title: "Export JSON",
      description: "Feature coming soon - export rule as JSON.",
    });
  };

  const handleTestRule = (results: any) => {
    setTestResults(results);
    setIsTestModalOpen(true);
  };

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-border px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h1 className="text-2xl font-semibold text-secondary-foreground">Dynamic Rule Engine</h1>
            <span className="text-sm text-muted-foreground bg-muted px-2 py-1 rounded">v1.0.0</span>
          </div>
          <div className="flex items-center space-x-3">
            <Button 
              variant="outline" 
              size="sm"
              onClick={handleSaveRule}
            >
              <Save className="h-4 w-4 mr-2" />
              Save Rule
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={handleLoadRule}
            >
              <FolderOpen className="h-4 w-4 mr-2" />
              Load Rule
            </Button>
            <Button 
              size="sm"
              onClick={handleExportRule}
            >
              <Download className="h-4 w-4 mr-2" />
              Export JSON
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Database Columns Sidebar */}
        <DatabaseColumnsSidebar />

        {/* Rule Builder Main Area */}
        <div className="flex-1 flex flex-col">
          <RuleBuilderForm onTestRule={handleTestRule} />
        </div>

        {/* Operators Sidebar */}
        <OperatorsSidebar />
      </div>

      {/* Test Results Modal */}
      <TestResultsModal
        isOpen={isTestModalOpen}
        onClose={() => setIsTestModalOpen(false)}
        results={testResults}
      />
    </div>
  );
}
