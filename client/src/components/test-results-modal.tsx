import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Download, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface TestResultsModalProps {
  isOpen: boolean;
  onClose: () => void;
  results: any;
}

export default function TestResultsModal({ isOpen, onClose, results }: TestResultsModalProps) {
  const { toast } = useToast();

  const handleExportResults = () => {
    if (!results) return;

    const dataStr = JSON.stringify(results, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement("a");
    link.href = url;
    link.download = `rule-test-results-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast({
      title: "Results Exported",
      description: "Test results have been exported as JSON file.",
    });
  };

  if (!results) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle>Rule Test Results</DialogTitle>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>

        <div className="overflow-y-auto space-y-4">
          {/* Success Status */}
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center mb-2">
              <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
              <span className="font-semibold text-green-800">Rule executed successfully</span>
            </div>
            <div className="text-sm text-green-700 space-y-1">
              <p>Matched records: <strong>{results.matchedRecords?.toLocaleString()}</strong></p>
              <p>Total records processed: <strong>{results.totalRecords?.toLocaleString()}</strong></p>
              <p>Execution time: <strong>{results.executionTime}</strong></p>
              <p>Success rate: <strong>{((results.matchedRecords / results.totalRecords) * 100).toFixed(1)}%</strong></p>
            </div>
          </div>

          {/* Sample Results */}
          {results.sampleResults && (
            <div>
              <h4 className="font-semibold text-foreground mb-2">Sample Results</h4>
              <div className="bg-muted rounded-lg p-3">
                <pre className="text-sm font-mono text-foreground overflow-x-auto">
                  {results.sampleResults.map((result: any, index: number) => (
                    <div key={index} className="mb-1">
                      {Object.entries(result).map(([key, value]) => 
                        `${key}: "${value}"`
                      ).join(', ')}
                    </div>
                  ))}
                </pre>
              </div>
            </div>
          )}

          {/* Test Metadata */}
          <div className="bg-muted rounded-lg p-3">
            <div className="text-sm text-muted-foreground">
              <p><strong>Tested at:</strong> {new Date(results.testedAt).toLocaleString()}</p>
              <p><strong>Rule validation:</strong> <Badge variant="outline" className="text-green-600 border-green-200">Passed</Badge></p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end space-x-3 pt-4 border-t border-border">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button onClick={handleExportResults}>
            <Download className="h-4 w-4 mr-2" />
            Export Results
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
