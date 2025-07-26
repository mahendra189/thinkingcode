export default async function handler(req, res) {
  // Only allow POST requests
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { input } = req.body;

    // Validate input
    if (!input || typeof input !== "string") {
      return res
        .status(400)
        .json({ error: "Input is required and must be a string" });
    }

    // Check if Gemini API key is configured
    if (!process.env.GEMINI_API_KEY) {
      return res
        .status(500)
        .json({ error: "Gemini API key not configured" });
    }

    // Updated prompt as requested
    const mergedPrompt = `You're a helpful coding assistant. When a user gives a request:

1. First, respond with ONLY the code in a code block without any comments
2. Then, add a new section titled ## Explanation and explain each line using rich markdown formatting:
   - Use headings (### Step 1, ### Step 2, etc.)
   - Use bullet points and numbered lists
   - Include \`inline code\` formatting for keywords and variables
   - Add tables when comparing concepts or showing data
   - Use LaTeX math for equations: $formula$ for inline, $$formula$$ for block
   - Include Mermaid diagrams for flowcharts, logic, or data flow: \`\`\`mermaid
     flowchart TD
       A[Start] --> B[Process]
       B --> C[End]
     \`\`\`
   - Include relevant images using markdown: ![Description](https://example.com/image.jpg)
   - Use educational images from reliable sources like:
     * Unsplash: https://unsplash.com/photos/...
     * Pixabay: https://pixabay.com/...
     * Educational diagrams: https://example.com/diagram.png
   - Use analogies and simple language that kids can understand
   - Break down complex concepts into simple steps
   - Use emojis and fun examples where appropriate
   - When describing visual concepts, suggest relevant images that could help explain the concept

3. DO NOT mix code and explanation

Request: ${input}`;

    // Call Gemini API
    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-goog-api-key": process.env.GEMINI_API_KEY,
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: mergedPrompt,
                },
              ],
            },
          ],
        }),
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error("Gemini API error:", errorData);

      if (response.status === 429) {
        throw new Error(
          "Rate limit exceeded. Please wait a moment and try again."
        );
      } else if (response.status === 401) {
        throw new Error("API key is invalid. Please check your configuration.");
      } else if (response.status === 403) {
        throw new Error(
          "Access denied. Please check your API key permissions."
        );
      } else {
        throw new Error(
          `Gemini API error: ${response.status} - ${errorData.error?.message || "Unknown error"}`
        );
      }
    }

    const data = await response.json();
    const content = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
    console.log("Raw API response:", content);

    const [codeBlock, ...rest] = content.split("## Explanation");
    console.log("Code block before cleaning:", codeBlock);

    // Remove code block markdown from code if present - more robust cleaning
    let code = codeBlock?.trim() || "";

    // Remove leading ```language and trailing ```
    code = code.replace(/^```[a-zA-Z]*\n?/, ""); // Remove opening ```
    code = code.replace(/```$/, ""); // Remove closing ```
    code = code.trim();

    console.log("Code after cleaning:", code);

    const explanation = rest.join("## Explanation")?.trim();

    return res.status(200).json({
      code,
      explanation,
    });
  } catch (error) {
    console.error("API error:", error);
    console.error("Error stack:", error.stack);
    return res.status(500).json({
      error: "Failed to generate code. Please try again.",
      details: error.message,
    });
  }
}
