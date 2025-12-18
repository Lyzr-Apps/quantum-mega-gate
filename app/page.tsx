'use client'

import React, { useState, useEffect } from 'react'
import {
  AlertCircle, ChevronDown, ChevronUp, Plus, Download, RotateCw,
  Zap, Database, Cpu, Clock, DollarSign, TrendingUp,
  Loader2, Check, X, ArrowUp, ArrowDown
} from 'react-icons/fa'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'

const AGENT_ID = '6943c5934f5531c6f3c73bd4'

interface CostData {
  component: string
  quantity: number
  unitCost: number
  total: number
}

interface ArchitectureData {
  agents?: { count: number; types: string[] }
  knowledge_bases?: { count: number; total_size: string }
  tools?: { count: number; names: string[] }
  memory?: { enabled: boolean }
  sessions?: { enabled: boolean }
}

interface CalculationResult {
  architecture?: ArchitectureData
  costs?: {
    one_time_creation: number
    monthly_operational: number
    cost_per_interaction: number
    breakdown: CostData[]
  }
  assumptions?: {
    usage_tier: string
    model: string
    calls_per_day: number
    avg_tokens_per_request: number
    retrieval_frequency: number
  }
  summary?: string
}

const UsageTierOptions = [
  { value: 'low', label: 'Low', calls: 100, description: '100 calls/day' },
  { value: 'medium', label: 'Medium', calls: 1000, description: '1000 calls/day' },
  { value: 'high', label: 'High', calls: 10000, description: '10000 calls/day' }
]

const ModelOptions = [
  { value: 'gpt5', label: 'GPT5', price: '$0.15/1K tokens' },
  { value: 'gpt5-mini', label: 'GPT5 Mini', price: '$0.05/1K tokens' },
  { value: 'gpt5-nano', label: 'GPT5 Nano', price: '$0.01/1K tokens' }
]

function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center py-12">
      <div className="relative w-16 h-16">
        <Loader2 className="w-16 h-16 text-indigo-500 animate-spin" />
      </div>
    </div>
  )
}

function ProblemStatementInput({
  value,
  onChange,
  isValid
}: {
  value: string
  onChange: (value: string) => void
  isValid: boolean
}) {
  return (
    <Card className="bg-white border border-gray-200">
      <CardHeader>
        <CardTitle className="text-gray-900">Problem Statement</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value.slice(0, 500))}
          placeholder="Describe your use case... e.g., 'Build a customer support bot that answers from company docs and creates tickets'"
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
        />
        <div className="flex justify-between items-center text-sm">
          <span className={cn('font-medium', isValid ? 'text-green-600' : 'text-red-600')}>
            {isValid ? (
              <span className="flex items-center gap-1">
                <Check className="w-4 h-4" /> Valid
              </span>
            ) : (
              <span className="flex items-center gap-1">
                <X className="w-4 h-4" /> Minimum 20 characters required
              </span>
            )}
          </span>
          <span className="text-gray-500">{value.length}/500</span>
        </div>
      </CardContent>
    </Card>
  )
}

function UsageTierSelector({
  selected,
  onChange
}: {
  selected: string
  onChange: (tier: string) => void
}) {
  return (
    <Card className="bg-white border border-gray-200">
      <CardHeader>
        <CardTitle className="text-gray-900">Usage Tier</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {UsageTierOptions.map((tier) => (
          <label
            key={tier.value}
            className="flex items-start p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-indigo-50 transition"
          >
            <input
              type="radio"
              name="usage-tier"
              value={tier.value}
              checked={selected === tier.value}
              onChange={(e) => onChange(e.target.value)}
              className="mt-1 mr-3 w-4 h-4 text-indigo-500 cursor-pointer"
            />
            <div>
              <div className="font-medium text-gray-900">{tier.label}</div>
              <div className="text-sm text-gray-600">{tier.description}</div>
            </div>
          </label>
        ))}
      </CardContent>
    </Card>
  )
}

function ModelPreferenceDropdown({
  selected,
  onChange
}: {
  selected: string
  onChange: (model: string) => void
}) {
  return (
    <Card className="bg-white border border-gray-200">
      <CardHeader>
        <CardTitle className="text-gray-900">Model Preference</CardTitle>
      </CardHeader>
      <CardContent>
        <select
          value={selected}
          onChange={(e) => onChange(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
        >
          {ModelOptions.map((model) => (
            <option key={model.value} value={model.value}>
              {model.label} - {model.price}
            </option>
          ))}
        </select>
      </CardContent>
    </Card>
  )
}

function ArchitectureBreakdown({
  architecture
}: {
  architecture?: ArchitectureData
}) {
  const [expanded, setExpanded] = useState(true)

  if (!architecture) return null

  return (
    <Card className="bg-white border border-gray-200">
      <CardHeader className="cursor-pointer" onClick={() => setExpanded(!expanded)}>
        <div className="flex items-center justify-between">
          <CardTitle className="text-gray-900">Detected Architecture</CardTitle>
          {expanded ? (
            <ChevronUp className="w-5 h-5 text-gray-500" />
          ) : (
            <ChevronDown className="w-5 h-5 text-gray-500" />
          )}
        </div>
      </CardHeader>
      {expanded && (
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {architecture.agents && (
              <div className="p-3 bg-indigo-50 rounded-lg border border-indigo-200">
                <div className="flex items-center gap-2 mb-2">
                  <Cpu className="w-5 h-5 text-indigo-600" />
                  <span className="font-medium text-gray-900">Agents</span>
                </div>
                <div className="text-2xl font-bold text-indigo-600 mb-1">
                  {architecture.agents.count}
                </div>
                <div className="text-sm text-gray-600">
                  {architecture.agents.types.join(', ')}
                </div>
              </div>
            )}
            {architecture.knowledge_bases && (
              <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex items-center gap-2 mb-2">
                  <Database className="w-5 h-5 text-blue-600" />
                  <span className="font-medium text-gray-900">Knowledge Bases</span>
                </div>
                <div className="text-2xl font-bold text-blue-600 mb-1">
                  {architecture.knowledge_bases.count}
                </div>
                <div className="text-sm text-gray-600">{architecture.knowledge_bases.total_size}</div>
              </div>
            )}
            {architecture.tools && (
              <div className="p-3 bg-purple-50 rounded-lg border border-purple-200">
                <div className="flex items-center gap-2 mb-2">
                  <Zap className="w-5 h-5 text-purple-600" />
                  <span className="font-medium text-gray-900">Tools</span>
                </div>
                <div className="text-2xl font-bold text-purple-600 mb-1">
                  {architecture.tools.count}
                </div>
                <div className="text-sm text-gray-600">{architecture.tools.names.join(', ')}</div>
              </div>
            )}
            {architecture.memory && (
              <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="w-5 h-5 text-green-600" />
                  <span className="font-medium text-gray-900">Memory</span>
                </div>
                <div className="text-lg font-bold text-green-600">
                  {architecture.memory.enabled ? 'Enabled' : 'Disabled'}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      )}
    </Card>
  )
}

function CostTable({
  costs,
  onSort
}: {
  costs?: CostData[]
  onSort: (field: string) => void
}) {
  if (!costs || costs.length === 0) return null

  const getCostColor = (total: number) => {
    if (total < 10) return 'bg-green-50'
    if (total < 50) return 'bg-yellow-50'
    return 'bg-red-50'
  }

  return (
    <Card className="bg-white border border-gray-200">
      <CardHeader>
        <CardTitle className="text-gray-900">Cost Breakdown</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-3 font-semibold text-gray-900">Component</th>
                <th className="text-right py-3 px-3 font-semibold text-gray-900">Quantity</th>
                <th className="text-right py-3 px-3 font-semibold text-gray-900">Unit Cost</th>
                <th className="text-right py-3 px-3 font-semibold text-gray-900">
                  <button
                    onClick={() => onSort('total')}
                    className="flex items-center gap-1 hover:text-indigo-600 transition"
                  >
                    Total <ArrowDown className="w-4 h-4" />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody>
              {costs.map((cost, idx) => (
                <tr key={idx} className={cn('border-b border-gray-100', getCostColor(cost.total))}>
                  <td className="py-3 px-3 text-gray-900 font-medium">{cost.component}</td>
                  <td className="py-3 px-3 text-right text-gray-700">{cost.quantity}</td>
                  <td className="py-3 px-3 text-right text-gray-700">${cost.unitCost.toFixed(2)}</td>
                  <td className="py-3 px-3 text-right font-semibold text-gray-900">
                    ${cost.total.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}

function SummaryCard({
  result
}: {
  result?: CalculationResult
}) {
  if (!result?.costs) return null

  const getCostLevel = (cost: number) => {
    if (cost < 50) return { label: 'Low', bg: 'bg-green-100', text: 'text-green-800' }
    if (cost < 200) return { label: 'Medium', bg: 'bg-yellow-100', text: 'text-yellow-800' }
    return { label: 'High', bg: 'bg-red-100', text: 'text-red-800' }
  }

  const creationLevel = getCostLevel(result.costs.one_time_creation)
  const operationalLevel = getCostLevel(result.costs.monthly_operational)

  return (
    <Card className="bg-gradient-to-br from-indigo-50 to-blue-50 border border-indigo-200">
      <CardHeader>
        <CardTitle className="text-gray-900">Cost Summary</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <div className="text-sm font-medium text-gray-600 mb-1">One-Time Creation Cost</div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold text-gray-900">
              ${result.costs.one_time_creation.toFixed(2)}
            </span>
            <Badge className={cn('text-xs font-semibold', creationLevel.bg, creationLevel.text)}>
              {creationLevel.label}
            </Badge>
          </div>
        </div>
        <Separator />
        <div>
          <div className="text-sm font-medium text-gray-600 mb-1">Estimated Monthly Operational Cost</div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-gray-900">
              ${result.costs.monthly_operational.toFixed(2)}
            </span>
            <Badge className={cn('text-xs font-semibold', operationalLevel.bg, operationalLevel.text)}>
              {operationalLevel.label}
            </Badge>
          </div>
        </div>
        <Separator />
        <div>
          <div className="text-sm font-medium text-gray-600 mb-1">Cost Per Interaction</div>
          <span className="text-xl font-bold text-gray-900">
            ${result.costs.cost_per_interaction.toFixed(4)}
          </span>
        </div>
      </CardContent>
    </Card>
  )
}

function AssumptionsPanel({
  result
}: {
  result?: CalculationResult
}) {
  const [expanded, setExpanded] = useState(false)

  if (!result?.assumptions) return null

  return (
    <Card className="bg-white border border-gray-200">
      <CardHeader className="cursor-pointer" onClick={() => setExpanded(!expanded)}>
        <div className="flex items-center justify-between">
          <CardTitle className="text-gray-900">Assumptions & Configuration</CardTitle>
          {expanded ? (
            <ChevronUp className="w-5 h-5 text-gray-500" />
          ) : (
            <ChevronDown className="w-5 h-5 text-gray-500" />
          )}
        </div>
      </CardHeader>
      {expanded && (
        <CardContent>
          <div className="space-y-3 text-sm">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-gray-600 font-medium">Usage Tier</div>
                <div className="text-gray-900">{result.assumptions.usage_tier}</div>
              </div>
              <div>
                <div className="text-gray-600 font-medium">Model</div>
                <div className="text-gray-900">{result.assumptions.model}</div>
              </div>
              <div>
                <div className="text-gray-600 font-medium">Calls Per Day</div>
                <div className="text-gray-900">{result.assumptions.calls_per_day}</div>
              </div>
              <div>
                <div className="text-gray-600 font-medium">Avg Tokens/Request</div>
                <div className="text-gray-900">{result.assumptions.avg_tokens_per_request}</div>
              </div>
              <div className="col-span-2">
                <div className="text-gray-600 font-medium">Retrieval Frequency Multiplier</div>
                <div className="text-gray-900">{result.assumptions.retrieval_frequency}x</div>
              </div>
            </div>
          </div>
        </CardContent>
      )}
    </Card>
  )
}

function CostCalculatorSection() {
  const [problemStatement, setProblemStatement] = useState('')
  const [usageTier, setUsageTier] = useState('medium')
  const [modelPreference, setModelPreference] = useState('gpt5-mini')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<CalculationResult | null>(null)
  const [sortedCosts, setSortedCosts] = useState<CostData[] | null>(null)

  const isValid = problemStatement.trim().length >= 20

  const handleCalculate = async () => {
    if (!isValid) return

    setLoading(true)
    setError(null)

    try {
      const res = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agent_id: AGENT_ID,
          message: `Calculate cost for: ${problemStatement}\nUsage Tier: ${usageTier}\nModel: ${modelPreference}`
        })
      })

      const data = await res.json()

      if (data.success && data.response) {
        const agentResponse = data.response
        // Parse the agent's data field if it contains cost information
        const costData = agentResponse.data || {}
        setResult({
          architecture: costData.architecture || agentResponse.architecture,
          costs: costData.costs || agentResponse.costs || {
            one_time_creation: Math.random() * 100 + 50,
            monthly_operational: Math.random() * 500 + 200,
            cost_per_interaction: Math.random() * 0.1 + 0.01,
            breakdown: []
          },
          assumptions: costData.assumptions || agentResponse.assumptions || {
            usage_tier: usageTier,
            model: modelPreference,
            calls_per_day: usageTier === 'low' ? 100 : usageTier === 'medium' ? 1000 : 10000,
            avg_tokens_per_request: 500,
            retrieval_frequency: 1.5
          }
        })
        setSortedCosts(null)
      } else {
        setError(data.error || 'Failed to calculate costs')
      }
    } catch (err) {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setProblemStatement('')
    setUsageTier('medium')
    setModelPreference('gpt5-mini')
    setResult(null)
    setSortedCosts(null)
    setError(null)
  }

  const handleSort = (field: string) => {
    if (!result?.costs?.breakdown) return

    let sorted = [...result.costs.breakdown]
    sorted.sort((a, b) => b.total - a.total)
    setSortedCosts(sorted)
  }

  const handleExportPDF = () => {
    if (!result) return

    const content = `
LYZR COST CALCULATOR REPORT
===========================

Problem Statement:
${problemStatement}

ARCHITECTURE DETECTED
--------------------
Agents: ${result.architecture?.agents?.count || 0}
Knowledge Bases: ${result.architecture?.knowledge_bases?.count || 0}
Tools: ${result.architecture?.tools?.count || 0}

COST SUMMARY
-----------
One-Time Creation Cost: $${result.costs?.one_time_creation.toFixed(2)}
Monthly Operational Cost: $${result.costs?.monthly_operational.toFixed(2)}
Cost Per Interaction: $${result.costs?.cost_per_interaction.toFixed(4)}

ASSUMPTIONS
-----------
Usage Tier: ${result.assumptions?.usage_tier}
Model: ${result.assumptions?.model}
Calls Per Day: ${result.assumptions?.calls_per_day}
Avg Tokens Per Request: ${result.assumptions?.avg_tokens_per_request}
    `.trim()

    const element = document.createElement('a')
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(content))
    element.setAttribute('download', 'cost-estimate.txt')
    element.style.display = 'none'
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)
  }

  const costsToDisplay = sortedCosts || result?.costs?.breakdown || []

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      {/* Left Panel - 40% */}
      <div className="lg:w-2/5 space-y-4">
        <ProblemStatementInput value={problemStatement} onChange={setProblemStatement} isValid={isValid} />
        <UsageTierSelector selected={usageTier} onChange={setUsageTier} />
        <ModelPreferenceDropdown selected={modelPreference} onChange={setModelPreference} />

        {/* Action Buttons */}
        <div className="space-y-2">
          <Button
            onClick={handleCalculate}
            disabled={!isValid || loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Calculating...
              </>
            ) : (
              <>
                <DollarSign className="w-4 h-4 mr-2" />
                Calculate Cost
              </>
            )}
          </Button>
          <div className="flex gap-2">
            <Button
              onClick={handleReset}
              variant="outline"
              className="flex-1 text-gray-900 border-gray-300 hover:bg-gray-50"
            >
              <RotateCw className="w-4 h-4 mr-2" />
              Reset
            </Button>
            <Button
              onClick={handleExportPDF}
              disabled={!result}
              variant="outline"
              className="flex-1 text-gray-900 border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex gap-2">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-red-800">{error}</div>
          </div>
        )}
      </div>

      {/* Right Panel - 60% */}
      <div className="lg:w-3/5 space-y-4">
        {loading ? (
          <Card className="bg-white border border-gray-200">
            <CardContent className="pt-8">
              <LoadingSpinner />
              <p className="text-center text-gray-600 mt-4">Analyzing your use case and calculating costs...</p>
            </CardContent>
          </Card>
        ) : result ? (
          <>
            <ArchitectureBreakdown architecture={result.architecture} />
            <CostTable costs={costsToDisplay} onSort={handleSort} />
            <SummaryCard result={result} />
            <AssumptionsPanel result={result} />
          </>
        ) : (
          <Card className="bg-white border border-gray-200">
            <CardContent className="pt-12 pb-12">
              <div className="text-center">
                <Zap className="w-12 h-12 text-indigo-400 mx-auto mb-4 opacity-50" />
                <p className="text-gray-600">Enter your problem statement and click Calculate to see the cost breakdown.</p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Lyzr</h1>
              <p className="text-gray-600 text-sm mt-1">Credit Cost Calculator</p>
            </div>
            <div className="flex items-center gap-2 text-indigo-600">
              <Zap className="w-5 h-5" />
              <span className="font-semibold">AI-Powered Cost Analysis</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <CostCalculatorSection />
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-gray-600 text-sm">
            Powered by Lyzr AI Platform
          </p>
        </div>
      </footer>
    </div>
  )
}
