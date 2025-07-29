import { useState } from "react";
import RulesManagementScreen from "@/components/rules-management-screen";
import RuleBuilderModal from "@/components/rule-builder-modal";
import TestResultsModal from "@/components/test-results-modal";
import type { Rule } from "@shared/schema";

export default function RuleBuilder() {
  const [isRuleModalOpen, setIsRuleModalOpen] = useState(false);
  const [isTestModalOpen, setIsTestModalOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<Rule | null>(null);
  const [testResults, setTestResults] = useState(null);

  const handleCreateRule = () => {
    setEditingRule(null);
    setIsRuleModalOpen(true);
  };

  const handleEditRule = (rule: Rule) => {
    setEditingRule(rule);
    setIsRuleModalOpen(true);
  };

  const handleCloseRuleModal = () => {
    setIsRuleModalOpen(false);
    setEditingRule(null);
  };

  const handleTestRule = (results: any) => {
    setTestResults(results);
    setIsTestModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <RulesManagementScreen 
        onCreateRule={handleCreateRule}
        onEditRule={handleEditRule}
      />

      {/* Rule Builder Modal */}
      <RuleBuilderModal
        isOpen={isRuleModalOpen}
        onClose={handleCloseRuleModal}
        editingRule={editingRule}
        onTestRule={handleTestRule}
      />

      {/* Test Results Modal */}
      <TestResultsModal
        isOpen={isTestModalOpen}
        onClose={() => setIsTestModalOpen(false)}
        results={testResults}
      />
    </div>
  );
}
