import { useState } from "react";
import CleanRuleBuilderForm from "@/components/clean-rule-builder-form";
import TestResultsModal from "@/components/test-results-modal";

export default function RuleBuilder() {
  const [isTestModalOpen, setIsTestModalOpen] = useState(false);
  const [testResults, setTestResults] = useState(null);

  const handleTestRule = (results: any) => {
    setTestResults(results);
    setIsTestModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto py-8 px-4">
        <CleanRuleBuilderForm onTestRule={handleTestRule} />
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
