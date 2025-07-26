export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const hasApiKey = !!process.env.GEMINI_API_KEY;
    const hasSiteUrl = !!process.env.SITE_URL;
    
    return res.status(200).json({
      status: 'API is working',
      hasApiKey,
      hasSiteUrl,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Test API error:', error);
    return res.status(500).json({ 
      error: 'Test failed',
      details: error.message 
    });
  }
} 