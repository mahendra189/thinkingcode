import { useState, useEffect } from "react";
import { Button } from "@heroui/button";
import { Input } from "@heroui/input";
import { Card } from "@heroui/card";
import { Spinner } from "@heroui/spinner";
import { title } from "@/components/primitives";
import DefaultLayout from "@/layouts/default";
import MarkdownRenderer from "@/components/MarkdownRenderer";
import Prism from "prismjs";
import "prismjs/themes/prism-tomorrow.css";
import mermaid from "mermaid";

const LANGUAGE_OPTIONS = [
  { label: "Python", value: "python" },
  { label: "JavaScript", value: "javascript" },
  { label: "Java", value: "java" },
  { label: "C++", value: "cpp" },
  { label: "C#", value: "csharp" },
  { label: "PHP", value: "php" },
  { label: "Ruby", value: "ruby" },
  { label: "Go", value: "go" },
  { label: "Rust", value: "rust" },
  { label: "Swift", value: "swift" },
];

interface GenerateResponse {
  code: string;
  explanation: string;
}

// Initialize mermaid
mermaid.initialize({
  startOnLoad: true,
  theme: 'default',
  securityLevel: 'loose',
});

export default function PlaygroundPage() {
  const [input, setInput] = useState("");
  const [codeOutput, setCodeOutput] = useState("");
  const [explanation, setExplanation] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [codeKey, setCodeKey] = useState(0);
  const [copied, setCopied] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState("python");

  useEffect(() => {
    if (codeOutput && !loading) {
      setCodeKey((prev) => prev + 1);
      setTimeout(() => {
        Prism.highlightAll();
      }, 0);
    }
  }, [codeOutput, loading]);

  // Detect programming language from code content
  const detectLanguage = (code: string): string => {
    const firstLine = code.split('\n')[0].toLowerCase();
    if (firstLine.includes('python') || code.includes('def ') || code.includes('import ') && code.includes('print(')) {
      return 'python';
    }
    if (firstLine.includes('javascript') || code.includes('function ') || code.includes('const ') || code.includes('let ') || code.includes('console.log')) {
      return 'javascript';
    }
    if (firstLine.includes('java') || code.includes('public class') || code.includes('System.out.println')) {
      return 'java';
    }
    if (firstLine.includes('cpp') || code.includes('#include') || code.includes('std::cout')) {
      return 'cpp';
    }
    if (firstLine.includes('c#') || code.includes('using System') || code.includes('Console.WriteLine')) {
      return 'csharp';
    }
    if (firstLine.includes('php') || code.includes('<?php') || code.includes('echo ')) {
      return 'php';
    }
    if (firstLine.includes('ruby') || code.includes('puts ') || code.includes('def ')) {
      return 'ruby';
    }
    if (firstLine.includes('go') || code.includes('package main') || code.includes('fmt.Println')) {
      return 'go';
    }
    if (firstLine.includes('rust') || code.includes('fn main') || code.includes('println!')) {
      return 'rust';
    }
    if (firstLine.includes('swift') || code.includes('import Foundation') || code.includes('print(')) {
      return 'swift';
    }
    // Default to javascript if no specific language is detected
    return 'javascript';
  };

  const detectedLanguage = detectLanguage(codeOutput);

  useEffect(() => {
    if (explanation) {
      // Render mermaid diagrams after explanation is loaded
      setTimeout(() => {
        mermaid.contentLoaded();
      }, 100);
    }
  }, [explanation]);

  const handleCopyCode = async () => {
    if (codeOutput) {
      await navigator.clipboard.writeText(codeOutput);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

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
        body: JSON.stringify({ input: input.trim(), language: selectedLanguage }),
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

  // Custom components for enhanced markdown rendering
  const components = {
    h3: (props: any) => (
      <h3 className="text-lg font-bold text-blue-600 dark:text-blue-400 mt-4 mb-2">
        {props.children}
      </h3>
    ),
    ul: (props: any) => (
      <ul className="list-disc list-inside space-y-1 my-2 text-gray-700 dark:text-gray-300">
        {props.children}
      </ul>
    ),
    li: (props: any) => (
      <li className="text-sm leading-relaxed">
        {props.children}
      </li>
    ),
    p: (props: any) => (
      <p className="text-sm leading-relaxed text-gray-700 dark:text-gray-300 mb-3">
        {props.children}
      </p>
    ),
    code: (props: any) => (
      <code className="bg-gray-100 dark:bg-gray-700 px-1 py-0.5 rounded text-xs font-mono text-purple-600 dark:text-purple-400">
        {props.children}
      </code>
    ),
    pre: (props: any) => {
      const content = props.children as React.ReactElement;
      if (content?.props?.children?.includes?.('mermaid')) {
        return (
          <div className="my-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border">
            <div className="mermaid">
              {content.props.children}
            </div>
          </div>
        );
      }
      return (
        <pre className="bg-gray-100 dark:bg-gray-700 p-3 rounded-lg overflow-x-auto text-xs">
          {props.children}
        </pre>
      );
    },
    table: (props: any) => (
      <div className="overflow-x-auto my-4">
        <table className="min-w-full border border-gray-300 dark:border-gray-600 rounded-lg">
          {props.children}
        </table>
      </div>
    ),
    th: (props: any) => (
      <th className="border border-gray-300 dark:border-gray-600 px-3 py-2 bg-gray-100 dark:bg-gray-700 text-left text-sm font-semibold">
        {props.children}
      </th>
    ),
    td: (props: any) => (
      <td className="border border-gray-300 dark:border-gray-600 px-3 py-2 text-sm">
        {props.children}
      </td>
    ),
  };

  return (
    <DefaultLayout>
      <div className="container mx-auto px-4 py-8">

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
            <select
              value={selectedLanguage}
              onChange={e => setSelectedLanguage(e.target.value)}
              className="rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={loading}
            >
              {LANGUAGE_OPTIONS.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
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
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">🧑‍💻 Generated Code</h2>
                {codeOutput && (
                  <Button
                    size="sm"
                    variant="flat"
                    onClick={handleCopyCode}
                    className="text-xs"
                  >
                    {copied ? "Copied!" : "Copy"}
                  </Button>
                )}
              </div>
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
                    className={`language-${selectedLanguage} text-sm rounded-lg overflow-auto bg-gray-900 text-white p-4 font-mono scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-gray-900 border border-gray-200 dark:border-gray-800`}
                  >
                    <code className={`language-${selectedLanguage}`}>
                      {codeOutput}
                    </code>
                  </pre>
                ) : (
                  <pre className={`language-${selectedLanguage} text-sm rounded-lg overflow-auto bg-gray-900 text-white p-4 font-mono scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-gray-900 border border-gray-200 dark:border-gray-800`}>
                    <code className={`language-${selectedLanguage}`}>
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
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">📘 Explanation</h2>
            </div>
            <div className="px-5 py-4 overflow-auto">
              <div className="prose prose-sm dark:prose-invert max-w-none">
                {loading ? (
                  <div className="flex items-center justify-center h-24">
                    <Spinner size="lg" />
                  </div>
                ) : explanation ? (
                  <MarkdownRenderer>{explanation}</MarkdownRenderer>
                ) : (
                  <p className="text-gray-600 dark:text-gray-400 text-sm">
                    A fun and simple explanation will appear here, perfect for beginners! 🎉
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