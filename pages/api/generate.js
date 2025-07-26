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

    // Prepare the system prompt
    const systemPrompt = `You're a code generator. Only generate clean, beginner-friendly code. 
    
    When responding:
    1. Generate only the code without any markdown formatting
    2. Provide a clear, simple explanation of what the code does
    3. Use comments in the code to explain complex parts
    4. Make the code easy to understand for beginners
    5. If the request is unclear, ask for clarification`;

    // Call OpenRouter API with Qwen Coder model
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'HTTP-Referer': process.env.SITE_URL || 'http://localhost:3000',
        'X-Title': 'ThinkingCode',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'qwen/qwen3-coder:free',
        messages: [
          {
            role: 'system',
            content: systemPrompt,
          },
          {
            role: 'user',
            content: `Generate code for: ${input}`,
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
    const assistantMessage = data.choices[0]?.message?.content;

    if (!assistantMessage) {
      throw new Error('No response from OpenRouter');
    }

    // Split the response into code and explanation
    // Look for common patterns to separate code from explanation
    const lines = assistantMessage.split('\n');
    let codeLines = [];
    let explanationLines = [];
    let inCodeBlock = false;

    for (const line of lines) {
      // Check if we're entering a code block
      if (line.trim().startsWith('```') || line.trim().startsWith('`')) {
        inCodeBlock = !inCodeBlock;
        continue;
      }

      // If we're in a code block or the line looks like code, add to code
      if (inCodeBlock || 
          line.includes('function') || 
          line.includes('const ') || 
          line.includes('let ') || 
          line.includes('var ') ||
          line.includes('import ') ||
          line.includes('export ') ||
          line.includes('class ') ||
          line.includes('if (') ||
          line.includes('for (') ||
          line.includes('while (') ||
          line.includes('return ') ||
          line.includes('console.') ||
          line.includes('//') ||
          line.includes('/*') ||
          line.includes('*/') ||
          line.trim().endsWith(';') ||
          line.trim().endsWith('{') ||
          line.trim().endsWith('}')) {
        codeLines.push(line);
      } else {
        explanationLines.push(line);
      }
    }

    // Clean up the arrays
    const code = codeLines.join('\n').trim();
    const explanation = explanationLines.join('\n').trim();

    // If we couldn't separate them properly, use the full response as code
    // and create a simple explanation
    const finalCode = code || assistantMessage;
    const finalExplanation = explanation || `This code implements the requested functionality: ${input}`;

    return res.status(200).json({
      code: finalCode,
      explanation: finalExplanation,
    });

  } catch (error) {
    console.error('API error:', error);
    return res.status(500).json({ 
      error: 'Failed to generate code. Please try again.' 
    });
  }
} 