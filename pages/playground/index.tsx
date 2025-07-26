import { Button } from "@heroui/button";
import { Textarea } from "@heroui/input";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { title } from "@/components/primitives";
import DefaultLayout from "@/layouts/default";

export default function PlaygroundPage() {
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
                classNames={{
                  input: "resize-none",
                  inputWrapper: "min-h-[200px]",
                }}
              />
              <Button
                color="primary"
                size="lg"
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
              >
                Generate Code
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
                      {/* Placeholder for generated code */}
                      <span className="text-gray-500">// Your generated code will appear here...</span>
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
                  <p className="text-gray-600 dark:text-gray-400 text-sm">
                    {/* Placeholder for explanation */}
                    Explanation of the generated code will appear here...
                  </p>
                </div>
              </CardBody>
            </Card>
          </div>
        </div>
      </div>
    </DefaultLayout>
  );
} 