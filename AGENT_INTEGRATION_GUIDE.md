# Lyzr Credit Cost Calculator - Agent Integration Guide

## Quick Start

### Agent IDs Reference
```
Manager Agent (Cost Calculator Coordinator):
  ID: 6943c5934f5531c6f3c73bd4

Sub-Agent 1 (Architecture Designer):
  ID: 6943c5884f5531c6f3c73bd0

Sub-Agent 2 (Cost Computation):
  ID: 6943c589a9f4cbcbc619e150
```

### How It Works

```
User Input (Problem + Tier + Model)
              ↓
        [API Endpoint]
              ↓
    /api/agent (POST)
              ↓
   Lyzr Agent API Call
              ↓
Cost Calculator Coordinator (Manager)
              ↓
         ┌─────────────────────┐
         ↓                     ↓
  Architecture Designer   Cost Computation
     Sub-Agent           Sub-Agent
         ↓                     ↓
    Architecture Info     Pricing Details
         ↓                     ↓
         └─────────────────────┘
              ↓
      Aggregate & Format
              ↓
      Return JSON Response
              ↓
    Frontend Parses & Displays
```

## Agent Communication Flow

### 1. Frontend Sends Request
```javascript
// User clicks "Calculate Cost"
const response = await fetch('/api/agent', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    agent_id: '6943c5934f5531c6f3c73bd4',
    message: `Calculate cost for: Customer support chatbot with KB
              Usage Tier: medium
              Model: gpt5-mini`
  })
})
```

### 2. API Route Receives & Forwards
- `/api/agent/route.ts` validates the request
- Forwards to Lyzr API with LYZR_API_KEY (server-side)
- Applies bulletproof JSON parsing
- Returns structured response

### 3. Manager Agent Coordinates
```
Message: "Calculate cost for: [problem]
          Usage Tier: [tier]
          Model: [model]"

Responsibilities:
1. Parse the problem statement
2. Send to Architecture Designer: "Design optimal infrastructure for [problem]"
3. Send to Cost Computation: "Calculate costs for [architecture]"
4. Aggregate both results
5. Return comprehensive cost report
```

### 4. Architecture Designer Analyzes
```
Input: Problem statement + usage tier
Output JSON:
{
  "agents": [
    {
      "name": "Support Bot Manager",
      "type": "Manager",
      "description": "...",
      "count": 1,
      "reasoning": "..."
    }
  ],
  "knowledge_bases": [
    {
      "name": "Company Documentation",
      "size_mb": 500,
      "retrieval_frequency": "high",
      "reasoning": "..."
    }
  ],
  "tools": [
    {
      "name": "email",
      "category": "communication",
      "estimated_calls_per_day": 50,
      "reasoning": "..."
    }
  ],
  "memory_required": true,
  "memory_reasoning": "...",
  "sessions_needed": 5,
  "sessions_reasoning": "...",
  "architecture_summary": "..."
}
```

### 5. Cost Computation Calculates
```
Input: Architecture design + usage tier
Output JSON:
{
  "creation_costs": {
    "agents": {"quantity": 1, "unit_cost": 2.50, "total": 2.50},
    "knowledge_bases": {"quantity": 1, "unit_cost": 55.00, "total": 55.00},
    "tools": {"quantity": 1, "unit_cost": 0.75, "total": 0.75},
    "memory_setup": {"quantity": 5, "unit_cost": 2.00, "total": 10.00},
    "sessions": {"quantity": 0, "unit_cost": 0.50, "total": 0.00},
    "subtotal_creation": 68.25
  },
  "operational_costs": {
    "api_calls_per_month": 30000,
    "api_call_cost": 30.00,
    "tokens_per_call": 1500,
    "total_tokens_monthly": 45000000,
    "token_cost": 2250.00,
    "kb_retrieval_monthly": 9000,
    "retrieval_cost": 9.00,
    "memory_monthly_cost": 10.00,
    "subtotal_operational": 2299.00
  },
  "summary": {
    "total_creation_cost": 68.25,
    "total_monthly_operational": 2299.00,
    "total_yearly_operational": 27588.00,
    "cost_per_interaction": 0.0767,
    "breakeven_months": 0.03
  }
}
```

### 6. Manager Aggregates Results
```
Coordinator combines:
- Architecture design from Sub-Agent 1
- Cost calculations from Sub-Agent 2
- User assumptions (tier, model, etc.)
- Reasoning and explanations

Final Response Format:
{
  "architecture": {...},
  "costs": {...},
  "assumptions": {...}
}
```

## Response Parsing (Frontend)

### Expected Response Structure
```javascript
{
  "success": true,
  "response": {
    "architecture": {
      "agents": [...],
      "knowledge_bases": [...],
      "tools": [...],
      "memory_required": boolean,
      "sessions_needed": number,
      "reasoning": "..."
    },
    "costs": {
      "creation_costs": {...},
      "operational_costs": {...},
      "summary": {...}
    },
    "assumptions": {
      "usage_tier": "medium",
      "model_selected": "gpt5-mini",
      "calls_per_day": 1000,
      "avg_tokens_per_request": 1500,
      "retrieval_frequency_multiplier": 1.5
    }
  },
  "raw_response": "...",
  "agent_id": "6943c5934f5531c6f3c73bd4",
  "user_id": "...",
  "session_id": "...",
  "timestamp": "2025-12-18T..."
}
```

### Frontend Processing
```javascript
const handleCalculate = async () => {
  const res = await fetch('/api/agent', {
    method: 'POST',
    body: JSON.stringify({ agent_id, message })
  })

  const data = await res.json()

  if (data.success) {
    // Extract architecture from response
    const architecture = data.response.architecture

    // Extract costs
    const costs = data.response.costs

    // Extract assumptions
    const assumptions = data.response.assumptions

    // Update state with parsed data
    setResult({ architecture, costs, assumptions })
  }
}
```

## Environment Setup

### Required Environment Variables
```bash
# .env.local
LYZR_API_KEY=your_lyzr_api_key_here
```

### API Key Location
- **Storage**: Server-side only (`.env.local`)
- **Usage**: Only in `/api/agent/route.ts`
- **Security**: Never exposed to client-side code
- **Transport**: Sent via `x-api-key` header to Lyzr API

## Testing the Integration

### 1. Test Simple Query
```javascript
// In browser console
await fetch('/api/agent', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    agent_id: '6943c5934f5531c6f3c73bd4',
    message: 'Calculate cost for: Simple chatbot'
  })
}).then(r => r.json()).then(console.log)
```

### 2. Test Complex Query
```javascript
const message = `Calculate cost for: Customer support chatbot with knowledge base, email integration, and multi-turn conversations
Usage Tier: high
Model: gpt5`

await fetch('/api/agent', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    agent_id: '6943c5934f5531c6f3c73bd4',
    message
  })
}).then(r => r.json()).then(console.log)
```

### 3. Expected Success Response
```json
{
  "success": true,
  "response": {
    "architecture": {
      "agents": [
        {
          "name": "Support Coordinator",
          "type": "Manager",
          "description": "...",
          "count": 1
        }
      ],
      "knowledge_bases": [
        {
          "name": "Company KB",
          "size_mb": 250,
          "retrieval_frequency": "high"
        }
      ],
      ...
    },
    "costs": {...},
    "assumptions": {...}
  },
  ...
}
```

## Troubleshooting

### Issue: "LYZR_API_KEY not configured"
- **Solution**: Add `LYZR_API_KEY` to `.env.local`
- **Check**: `echo $LYZR_API_KEY` in terminal

### Issue: Agent returns invalid JSON
- **Solution**: API has bulletproof parsing (automatic)
- **Fallback**: Check console logs for parsing strategy used
- **Debug**: `raw_response` field shows original response

### Issue: Sub-agents not responding
- **Check**: Agent IDs are correct in manager agent config
- **Verify**: Sub-agents exist and are accessible
- **Logs**: Check manager agent logs in Lyzr dashboard

### Issue: Frontend shows "Network error"
- **Check**: API endpoint is `/api/agent` (POST)
- **Verify**: Request body has `agent_id` and `message`
- **Headers**: Ensure `Content-Type: application/json`

## Agent Instructions Customization

### To Update Manager Agent
```
Agent ID: 6943c5934f5531c6f3c73bd4
Edit: agent_instructions (in Lyzr dashboard)
Key Points:
- Manages sub-agent orchestration
- Aggregates results
- Formats comprehensive report
```

### To Update Architecture Designer
```
Agent ID: 6943c5884f5531c6f3c73bd0
Edit: agent_instructions
Key Points:
- Analyzes problem statements
- Designs infrastructure
- Returns structured JSON
```

### To Update Cost Computation
```
Agent ID: 6943c589a9f4cbcbc619e150
Edit: agent_instructions
Key Points:
- Maps architecture to pricing
- Calculates creation costs
- Projects operational costs
- Embedded pricing model
```

## Performance Notes

- **API Latency**: ~2-3 seconds for full calculation
- **JSON Parsing**: Bulletproof with 5 fallback strategies
- **Frontend Responsiveness**: Loading spinner during calculation
- **Error Recovery**: Graceful fallbacks for malformed JSON

## Security Considerations

✅ API key stored server-side only
✅ No client-side API exposure
✅ Environment variable based configuration
✅ Secure header transmission (x-api-key)
✅ Input validation on both client and server
✅ No hardcoded credentials

## Next Steps

1. Verify all agent IDs are correct
2. Set `LYZR_API_KEY` in `.env.local`
3. Run `npm run dev`
4. Open http://localhost:3000
5. Test with sample problem statement
6. Verify cost breakdown displays correctly
7. Export PDF to confirm formatting
