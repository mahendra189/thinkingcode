import React, { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";

interface MarkdownRendererProps {
  children: string;
}

const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ children }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (isClient && containerRef.current) {
      // Dynamically import mermaid only on client side
      import("mermaid").then((mermaidModule) => {
        const mermaid = mermaidModule.default;
        mermaid.contentLoaded();
      });
    }
  }, [children, isClient]);

  // Custom renderer for code blocks
  const components = {
    code({ node, inline, className, children, ...props }: any) {
      const match = /language-(\w+)/.exec(className || "");
      const isMermaid = match && match[1] === "mermaid";
      
      if (isMermaid && isClient) {
        return (
          <div className="my-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border">
            <div className="mermaid">{String(children).trim()}</div>
          </div>
        );
      }
      
      if (isMermaid && !isClient) {
        // Show placeholder during SSR
        return (
          <div className="my-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border">
            <div className="text-gray-500 text-sm">Loading diagram...</div>
          </div>
        );
      }
      
      return (
        <code
          className={
            "bg-gray-100 dark:bg-gray-700 px-1 py-0.5 rounded text-xs font-mono text-purple-600 dark:text-purple-400 " +
            (className || "")
          }
          {...props}
        >
          {children}
        </code>
      );
    },
    h1: (props: any) => <h1 className="text-2xl font-bold mt-6 mb-3 text-blue-700 dark:text-blue-400" {...props} />,
    h2: (props: any) => <h2 className="text-xl font-bold mt-5 mb-2 text-blue-600 dark:text-blue-300" {...props} />,
    h3: (props: any) => <h3 className="text-lg font-bold mt-4 mb-2 text-blue-500 dark:text-blue-200" {...props} />,
    ul: (props: any) => <ul className="list-disc list-inside space-y-1 my-2 text-gray-700 dark:text-gray-300" {...props} />,
    ol: (props: any) => <ol className="list-decimal list-inside space-y-1 my-2 text-gray-700 dark:text-gray-300" {...props} />,
    li: (props: any) => <li className="text-sm leading-relaxed" {...props} />,
    p: (props: any) => <p className="text-sm leading-relaxed text-gray-700 dark:text-gray-300 mb-3" {...props} />,
    table: (props: any) => (
      <div className="overflow-x-auto my-4">
        <table className="min-w-full border border-gray-300 dark:border-gray-600 rounded-lg" {...props} />
      </div>
    ),
    th: (props: any) => <th className="border border-gray-300 dark:border-gray-600 px-3 py-2 bg-gray-100 dark:bg-gray-700 text-left text-sm font-semibold" {...props} />,
    td: (props: any) => <td className="border border-gray-300 dark:border-gray-600 px-3 py-2 text-sm" {...props} />,
    img: (props: any) => (
      <div className="my-4">
        <img 
          {...props} 
          className="max-w-full h-auto rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
            e.currentTarget.nextElementSibling?.classList.remove('hidden');
          }}
        />
        <div className="hidden text-sm text-gray-500 dark:text-gray-400 mt-2 text-center">
          Image could not be loaded: {props.alt || 'No description'}
        </div>
      </div>
    ),
  };

  return (
    <div ref={containerRef} className="prose prose-sm dark:prose-invert max-w-none">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={components}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
};

export default MarkdownRenderer; 