import React, { useEffect, useRef, useState } from "react";

interface CodeBlockProps {
  code: string;
  language?: string;
  showLineNumbers?: boolean;
}

const LANGUAGE_LABELS: Record<string, string> = {
  python: "Python",
  javascript: "JavaScript",
  java: "Java",
  cpp: "C++",
  csharp: "C#",
  php: "PHP",
  ruby: "Ruby",
  go: "Go",
  rust: "Rust",
  swift: "Swift",
};

const CodeBlock: React.FC<CodeBlockProps> = ({ code, language = "python", showLineNumbers = false }) => {
  const codeRef = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let isMounted = true;
    async function highlight() {
      if (typeof window !== "undefined" && codeRef.current) {
        const Prism = (await import("prismjs")).default;
        await import("prismjs/components/prism-python");
        await import("prismjs/components/prism-javascript");
        await import("prismjs/components/prism-java");
        await import("prismjs/components/prism-cpp");
        await import("prismjs/components/prism-csharp");
        await import("prismjs/components/prism-php");
        await import("prismjs/components/prism-ruby");
        await import("prismjs/components/prism-go");
        await import("prismjs/components/prism-rust");
        await import("prismjs/components/prism-swift");
        if (isMounted) {
          Prism.highlightElement(codeRef.current!);
        }
      }
    }
    highlight();
    return () => { isMounted = false; };
  }, [code, language]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Prepare code lines for line numbers
  const codeLines = code.split("\n");

  return (
    <div className="relative bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 overflow-auto shadow-sm">
      <div className="flex items-center justify-between px-4 pt-3 pb-1 border-b border-gray-800">
        <span className="text-xs font-semibold text-blue-400 uppercase tracking-wide">
          {LANGUAGE_LABELS[language] || language}
        </span>
        <button
          onClick={handleCopy}
          className="text-xs px-2 py-1 rounded bg-gray-800 hover:bg-gray-700 text-gray-200 border border-gray-700 ml-2 focus:outline-none"
        >
          {copied ? "Copied!" : "Copy"}
        </button>
      </div>
      <pre className="text-sm p-4 font-mono leading-relaxed bg-gray-900 text-white scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-gray-900">
        {showLineNumbers && (
          <code className="select-none text-gray-600 dark:text-gray-500 text-right pr-3 float-left">
            {codeLines.map((_, i) => (
              <span key={i} className="block">{i + 1}</span>
            ))}
          </code>
        )}
        <code
          ref={codeRef}
          className={`language-${language} block whitespace-pre overflow-x-auto`}
          style={{ display: showLineNumbers ? "inline-block" : undefined, minWidth: 0 }}
        >
          {code}
        </code>
      </pre>
    </div>
  );
};

export default CodeBlock; 