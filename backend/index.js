const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(bodyParser.json());

let tickets = [];

const CATEGORIES = {
  'Billing': ['refund', 'payment', 'charged', 'invoice'],
  'Technical': ['error', 'bug', 'crash', 'not working'],
  'Account': ['login', 'password', 'account', 'signup'],
  'Feature Request': ['feature', 'request', 'add', 'improve']
};

const PRIORITIES = {
  'P0': ['urgent', 'immediately', 'system down'],
  'P1': ['asap', 'important'],
  'P3': ['low', 'whenever']
};

function analyzeTicket(message) {
  const lowerMessage = message.toLowerCase();
  
  let category = 'Other';
  let categoryScore = 0;
  let matchedKeywords = [];

  // Determine Category
  for (const [cat, keywords] of Object.entries(CATEGORIES)) {
    let score = 0;
    for (const keyword of keywords) {
      if (lowerMessage.includes(keyword)) {
        score++;
        matchedKeywords.push(keyword);
      }
    }
    if (score > categoryScore) {
      categoryScore = score;
      category = cat;
    }
  }

  // Determine Priority
  let priority = 'P2'; // default
  let priorityScore = 0;
  
  for (const [pri, keywords] of Object.entries(PRIORITIES)) {
    for (const keyword of keywords) {
      if (lowerMessage.includes(keyword)) {
        // Find highest severity. P0 > P1 > P3.
        if (pri === 'P0') {
           priority = 'P0';
           priorityScore += 1;
           matchedKeywords.push(keyword);
        } else if (pri === 'P1' && priority !== 'P0') {
           priority = 'P1';
           priorityScore += 1;
           matchedKeywords.push(keyword);
        } else if (pri === 'P3' && priority !== 'P0' && priority !== 'P1') {
           priority = 'P3';
           priorityScore += 1;
           matchedKeywords.push(keyword);
        }
      }
    }
  }

  // Mandatory Custom Rule
  if (lowerMessage.includes('refund')) {
    category = 'Billing';
    if (priority !== 'P0') {
      priority = 'P1';
    }
    if (!matchedKeywords.includes('refund')) {
       matchedKeywords.push('refund');
    }
  }

  // Clean matched keywords uniqueness
  matchedKeywords = [...new Set(matchedKeywords)];

  // Calculate fake confidence based on matches
  let confidence = 0.5; // base
  confidence += Math.min(matchedKeywords.length * 0.1, 0.49); // max 0.99

  if (category === 'Other' && priority === 'P2' && matchedKeywords.length === 0) {
      confidence = 0.3; // Low confidence for fallback
  }

  return {
    category,
    priority,
    keywords: matchedKeywords,
    confidence: Math.round(confidence * 100) / 100, // round to 2 decimals
    message
  };
}

// Endpoints
app.post('/tickets/analyze', (req, res) => {
  const { message } = req.body;
  
  if (!message || message.trim() === '') {
    return res.status(400).json({ error: 'Message is required' });
  }

  const analysis = analyzeTicket(message);
  
  const ticket = {
    id: Date.now().toString(),
    ...analysis,
    createdAt: new Date().toISOString()
  };

  tickets.unshift(ticket); // Add to front of array for newest first

  res.json(ticket);
});

app.get('/tickets', (req, res) => {
  res.json(tickets);
});

app.listen(PORT, () => {
  console.log(`Backend server running on port ${PORT}`);
});
