import { useState, useEffect } from "react";
import { Button } from "@heroui/button";
import { Input } from "@heroui/input";
import { Card } from "@heroui/card";
import { Spinner } from "@heroui/spinner";
import { title } from "@/components/primitives";
import DefaultLayout from "@/layouts/default";
import ReactMarkdown from "react-markdown";
import Prism from "prismjs";
import "prismjs/themes/prism-tomorrow.css";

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
  const [codeKey, setCodeKey] = useState(0);

  useEffect(() => {
    if (codeOutput && !loading) {
      setCodeKey((prev) => prev + 1);
      setTimeout(() => {
        Prism.highlightAll();
      }, 0);
    }
  }, [codeOutput, loading]);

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
        headers: { "Content-Type": "application/json" },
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
      <div className="container mx-auto px-4 py-8">
        {/* Page Title */}
        <div className="mb-8 text-center">
          <h1 className={title({ size: "lg" })}>ThinkingCode Playground</h1>
        </div>

        {/* Input Box */}
        <Card className="mb-6 p-0 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 shadow-sm">
          <div className="flex flex-col md:flex-row items-center gap-4 p-6">
            <Input
              type="text"
              placeholder="Describe what you want to code..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              isDisabled={loading}
              className="flex-1 min-w-0"
              classNames={{ inputWrapper: "min-h-[48px]" }}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleGenerate(); } }}
            />
            <Button
              color="primary"
              size="lg"
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 min-w-[140px]"
              onClick={handleGenerate}
              isDisabled={loading || !input.trim()}
              startContent={loading ? <Spinner size="sm" color="white" /> : undefined}
            >
              {loading ? "Generating..." : "Generate"}
            </Button>
          </div>
          {error && (
            <div className="text-red-600 dark:text-red-400 text-sm bg-red-50 dark:bg-red-900/20 p-3 rounded-b-lg border-t border-gray-200 dark:border-gray-700">
              {error}
            </div>
          )}
        </Card>

        {/* Output Section: Horizontal Flex */}
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Code Output */}
          <Card className="flex-1 p-0 border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 shadow-sm overflow-hidden">
            <div className="px-5 pt-5 pb-2 border-b border-gray-200 dark:border-gray-800">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Code</h2>
            </div>
            <div className="px-5 py-4">
              <div className="relative">
                {loading ? (
                  <div className="flex items-center justify-center h-32">
                    <Spinner size="lg" color="white" />
                  </div>
                ) : codeOutput ? (
                  <pre
                    key={codeKey}
                    className="language-javascript text-sm rounded-lg max-h-80 overflow-auto bg-gray-900 text-white p-4 font-mono scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-gray-900 border border-gray-200 dark:border-gray-800"
                  >
                    <code className="language-javascript">
                      {codeOutput}
                    </code>
                  </pre>
                ) : (
                  <pre className="language-javascript text-sm rounded-lg max-h-80 overflow-auto bg-gray-900 text-white p-4 font-mono scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-gray-900 border border-gray-200 dark:border-gray-800">
                    <code className="language-javascript">
                      <span className="text-gray-500">// Your generated code will appear here...</span>
                    </code>
                  </pre>
                )}
              </div>
            </div>
          </Card>

          {/* Explanation Output */}
          <Card className="flex-1 p-0 border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm overflow-hidden">
            <div className="px-5 pt-5 pb-2 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Explanation</h2>
            </div>
            <div className="px-5 py-4 max-h-80 overflow-auto">
              <div className="prose prose-sm dark:prose-invert max-w-none">
                {loading ? (
                  <div className="flex items-center justify-center h-24">
                    <Spinner size="lg" />
                  </div>
                ) : explanation ? (
                  <ReactMarkdown>{explanation}</ReactMarkdown>
                ) : (
                  <p className="text-gray-600 dark:text-gray-400 text-sm">
                    Explanation of the generated code will appear here...
                  </p>
                )}
              </div>
            </div>
          </Card>
        </div>
      </div>
    </DefaultLayout>
  );
} 