import { useState } from "react";
import { Button } from "@heroui/button";
import { Textarea } from "@heroui/input";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Spinner } from "@heroui/spinner";
import { title } from "@/components/primitives";
import DefaultLayout from "@/layouts/default";

interface GenerateResponse {
  code: string;
  explanation: string;
}

export default function PlaygroundPage() {
  const [input, setInput] = useState("");
  const [codeOutput, setCodeOutput] = useState("");
  const [explanation, setExplanation] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGenerate = async () => {
    if (!input.trim()) {
      setError("Please describe what you want to code.");
      return;
    }

    setLoading(true);
    setError("");
    setCodeOutput("");
    setExplanation("");

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ input: input.trim() }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data: GenerateResponse = await response.json();
      setCodeOutput(data.code);
      setExplanation(data.explanation);
    } catch (err) {
      console.error("Error generating code:", err);
      setError(err instanceof Error ? err.message : "Failed to generate code. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <DefaultLayout>
      <div className="container mx-auto px-6 py-8">
        {/* Page Title */}
        <div className="mb-8 text-center">
          <h1 className={title({ size: "lg" })}>
            ThinkingCode Playground
          </h1>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Section - Input */}
          <Card className="w-full">
            <CardHeader className="pb-4">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                Describe Your Code
              </h2>
            </CardHeader>
            <CardBody className="space-y-4">
              <Textarea
                placeholder="Describe what you want to code..."
                minRows={8}
                maxRows={12}
                className="w-full"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                isDisabled={loading}
                classNames={{
                  input: "resize-none",
                  inputWrapper: "min-h-[200px]",
                }}
              />
              
              {/* Error Message */}
              {error && (
                <div className="text-red-600 dark:text-red-400 text-sm bg-red-50 dark:bg-red-900/20 p-3 rounded-lg">
                  {error}
                </div>
              )}

              <Button
                color="primary"
                size="lg"
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                onClick={handleGenerate}
                isDisabled={loading || !input.trim()}
                startContent={loading ? <Spinner size="sm" color="white" /> : undefined}
              >
                {loading ? "Generating..." : "Generate Code"}
              </Button>
            </CardBody>
          </Card>

          {/* Right Section - Output */}
          <div className="space-y-6">
            {/* Code Block */}
            <Card className="w-full">
              <CardHeader className="pb-4">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Generated Code
                </h2>
              </CardHeader>
              <CardBody>
                <div className="bg-gray-900 dark:bg-gray-900 rounded-lg p-4 min-h-[200px]">
                  <pre className="text-gray-300 text-sm">
                    <code>
                      {loading ? (
                        <div className="flex items-center justify-center h-32">
                          <Spinner size="lg" color="white" />
                        </div>
                      ) : codeOutput ? (
                        codeOutput
                      ) : (
                        <span className="text-gray-500">// Your generated code will appear here...</span>
                      )}
                    </code>
                  </pre>
                </div>
              </CardBody>
            </Card>

            {/* Explanation Block */}
            <Card className="w-full">
              <CardHeader className="pb-4">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Explanation
                </h2>
              </CardHeader>
              <CardBody>
                <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4 min-h-[150px]">
                  {loading ? (
                    <div className="flex items-center justify-center h-24">
                      <Spinner size="lg" />
                    </div>
                  ) : explanation ? (
                    <p className="text-gray-600 dark:text-gray-400 text-sm whitespace-pre-wrap">
                      {explanation}
                    </p>
                  ) : (
                    <p className="text-gray-600 dark:text-gray-400 text-sm">
                      Explanation of the generated code will appear here...
                    </p>
                  )}
                </div>
              </CardBody>
            </Card>
          </div>
        </div>
      </div>
    </DefaultLayout>
  );
} 