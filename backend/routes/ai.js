const express = require('express');
const { authMiddleware } = require('../middleware');

const router = express.Router();

router.post('/cover-letter', authMiddleware, async (req, res) => {
  const { company, role, notes } = req.body;
  if (!company || !role)
    return res.status(400).json({ error: 'Company and role are required' });

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1024,
        messages: [{
          role: 'user',
          content: `Write a professional cover letter for a ${role} position at ${company}.
${notes ? `Additional context: ${notes}` : ''}
The applicant is Aishat Onakoya, a full-stack developer with experience in Node.js, React, Python, Flutter, and machine learning.
Keep it concise, professional, and compelling — 3 paragraphs maximum.`
        }]
      }),
    });
    const data = await response.json();
    res.json({ coverLetter: data.content[0].text });
  } catch (err) {
    res.status(500).json({ error: 'Failed to generate cover letter' });
  }
});

module.exports = router;