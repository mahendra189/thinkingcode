export default async function handler(req, res) {
  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { input } = req.body;

    // Validate input
    if (!input || typeof input !== 'string') {
      return res.status(400).json({ error: 'Input is required and must be a string' });
    }

    // Check if OpenRouter API key is configured
    if (!process.env.OPENROUTER_API_KEY) {
      return res.status(500).json({ error: 'OpenRouter API key not configured' });
    }

    // Updated prompt as requested
    const mergedPrompt = `You're a helpful coding assistant. When a user gives a request:\n- First, respond with ONLY the code in a code block without any comments\n- Then, add a new section titled ## Explanation and explain each line using markdown in a very simple way which kids also can relate and understand well\n- Use bullet points or \`inline code\` formatting for keywords\n- DO NOT mix code and explanation\n\nRequest: ${input}`;

    // Call OpenRouter API with Gemma model (no system prompt allowed)
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'HTTP-Referer': process.env.SITE_URL || 'http://localhost:3000',
        'X-Title': 'ThinkingCode',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'google/gemma-3n-e4b-it:free',
        messages: [
          {
            role: 'user',
            content: mergedPrompt,
          },
        ],
        max_tokens: 1000,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('OpenRouter API error:', errorData);
      throw new Error(`OpenRouter API error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content || '';
    console.log('Raw API response:', content);
    
    const [codeBlock, ...rest] = content.split('## Explanation');
    console.log('Code block before cleaning:', codeBlock);

    // Remove code block markdown from code if present - more robust cleaning
    let code = codeBlock?.trim() || '';
    
    // Remove leading ```language and trailing ```
    code = code.replace(/^```[a-zA-Z]*\n?/, ''); // Remove opening ```
    code = code.replace(/```$/, ''); // Remove closing ```
    code = code.trim();
    
    console.log('Code after cleaning:', code);
    
    const explanation = rest.join('## Explanation')?.trim();

    return res.status(200).json({
      code,
      explanation,
    });

  } catch (error) {
    console.error('API error:', error);
    return res.status(500).json({ 
      error: 'Failed to generate code. Please try again.' 
    });
  }
} 