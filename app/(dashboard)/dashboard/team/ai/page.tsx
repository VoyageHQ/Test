"use client";

import { useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import { AreaChart, RankedList, StatTile } from "@/components/dashboard/charts";
import {
  Badge, Button, Card, CopyButton, Input, Note, Progress, Select, Switch, Tabs, useToast,
} from "@/components/ui";
import { Key, Search, Sparkles, Zap } from "@/components/icons";
import { formatNumber, seededRandom, randomId } from "@/lib/utils";

const MODELS = [
  { id: "anthropic/claude-opus-5", provider: "Anthropic", context: "500K", inPrice: 5, outPrice: 25, weight: 34 },
  { id: "anthropic/claude-sonnet-5", provider: "Anthropic", context: "500K", inPrice: 1.5, outPrice: 7.5, weight: 22 },
  { id: "openai/gpt-5", provider: "OpenAI", context: "400K", inPrice: 3, outPrice: 15, weight: 14 },
  { id: "google/gemini-3-pro", provider: "Google", context: "2M", inPrice: 2.5, outPrice: 12, weight: 11 },
  { id: "deepseek/v4-flash", provider: "DeepSeek", context: "256K", inPrice: 0.14, outPrice: 0.6, weight: 8 },
  { id: "meta/llama-5-70b", provider: "Meta", context: "128K", inPrice: 0.3, outPrice: 0.9, weight: 5 },
  { id: "mistral/large-3", provider: "Mistral", context: "256K", inPrice: 1.8, outPrice: 6, weight: 3 },
  { id: "xai/grok-5", provider: "xAI", context: "1M", inPrice: 2, outPrice: 10, weight: 3 },
];

export default function AIGatewayPage() {
  const store = useStore();
  const { toast } = useToast();

  const [tab, setTab] = useState("overview");
  const [query, setQuery] = useState("");
  const [budgetEnabled, setBudgetEnabled] = useState(true);
  const [budget, setBudget] = useState("500");
  const [range, setRange] = useState("30");
  const [apiKey] = useState(() => `vck_${randomId(32)}`);
  const [keyRevealed, setKeyRevealed] = useState(false);

  const data = useMemo(() => {
    const rand = seededRandom(store.currentTeam.id.length * 15485867);
    const days = Number(range);

    const series = Array.from({ length: days }, (_, i) => {
      const d = new Date(Date.now() - (days - 1 - i) * 86_400_000);
      const dow = d.getDay();
      const weekend = dow === 0 || dow === 6 ? 0.55 : 1;
      return {
        label: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        value: +((8 + rand() * 26) * weekend).toFixed(2),
        secondary: Math.floor((180_000 + rand() * 620_000) * weekend),
      };
    });

    const totalSpend = series.reduce((s, p) => s + p.value, 0);
    const totalRequests = Math.floor(totalSpend * 1_240);
    const totalTokens = series.reduce((s, p) => s + (p.secondary ?? 0), 0);

    const weightSum = MODELS.reduce((s, m) => s + m.weight, 0);
    const byModel = MODELS.map((m) => ({
      label: m.id,
      value: Math.floor((m.weight / weightSum) * totalRequests),
      pct: (m.weight / weightSum) * 100,
    }));

    const byProvider = Object.entries(
      MODELS.reduce<Record<string, number>>((acc, m) => {
        acc[m.provider] = (acc[m.provider] ?? 0) + m.weight;
        return acc;
      }, {})
    ).map(([provider, weight]) => ({
      label: provider,
      value: Math.floor((weight / weightSum) * totalRequests),
      pct: (weight / weightSum) * 100,
    }));

    return { series, totalSpend, totalRequests, totalTokens, byModel, byProvider };
  }, [store.currentTeam.id, range]);

  const visibleModels = MODELS.filter(
    (m) =>
      !query ||
      `${m.id} ${m.provider}`.toLowerCase().includes(query.toLowerCase())
  );

  const budgetPct = (data.totalSpend / Number(budget || 1)) * 100;

  return (
    <div className="mx-auto w-full max-w-[1400px] px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-heading-1 text-gray-1000">
            AI Gateway
            <Badge variant="purple-subtle">Beta</Badge>
          </h1>
          <p className="mt-1 text-sm text-gray-900">
            One endpoint for hundreds of models, with failover, budgets, and per-request
            observability.
          </p>
        </div>
        <Select value={range} onChange={(e) => setRange(e.target.value)} className="w-auto min-w-[150px]">
          <option value="7">Last 7 days</option>
          <option value="30">Last 30 days</option>
          <option value="90">Last 90 days</option>
        </Select>
      </div>

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile label="Spend" value={`$${data.totalSpend.toFixed(2)}`} hint={`last ${range} days`} />
        <StatTile label="Requests" value={formatNumber(data.totalRequests)} hint="across all models" />
        <StatTile label="Tokens" value={formatNumber(data.totalTokens)} hint="input + output" />
        <StatTile label="Models Available" value="312" hint="across 14 providers" />
      </div>

      <Tabs
        active={tab}
        onChange={setTab}
        className="mb-6"
        tabs={[
          { id: "overview", label: "Overview" },
          { id: "models", label: "Models" },
          { id: "budgets", label: "Budgets" },
          { id: "keys", label: "API Keys" },
        ]}
      />

      {tab === "overview" && (
        <>
          <Card className="mb-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-400 px-5 py-3.5">
              <h2 className="text-sm font-medium text-gray-1000">Spend over time</h2>
              <div className="flex items-center gap-4 text-xs text-gray-900">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-blue-700" /> USD
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-purple-700" /> Tokens
                </span>
              </div>
            </div>
            <div className="p-5">
              <AreaChart
                data={data.series}
                valueLabel="USD"
                secondaryLabel="tokens"
                height={250}
                formatValue={(n) => (n < 1000 ? `$${n.toFixed(2)}` : formatNumber(n))}
              />
            </div>
          </Card>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <div className="border-b border-gray-400 px-5 py-3.5">
                <h2 className="text-sm font-medium text-gray-1000">Requests by model</h2>
              </div>
              <div className="p-5">
                <RankedList items={data.byModel} labelHeader="Model" valueHeader="Requests" />
              </div>
            </Card>

            <Card>
              <div className="border-b border-gray-400 px-5 py-3.5">
                <h2 className="text-sm font-medium text-gray-1000">Requests by provider</h2>
              </div>
              <div className="p-5">
                <RankedList items={data.byProvider} labelHeader="Provider" valueHeader="Requests" />
              </div>
            </Card>
          </div>
        </>
      )}

      {tab === "models" && (
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-400 px-5 py-3.5">
            <h2 className="text-sm font-medium text-gray-1000">Available models</h2>
            <div className="w-56">
              <Input
                placeholder="Search models…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                prefix={<Search size={14} />}
                inputSize="small"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead>
                <tr className="border-b border-gray-400 text-xs text-gray-700">
                  <th className="px-5 py-2.5 text-left font-medium">Model</th>
                  <th className="px-5 py-2.5 text-left font-medium">Provider</th>
                  <th className="px-5 py-2.5 text-right font-medium">Context</th>
                  <th className="px-5 py-2.5 text-right font-medium">Input / 1M</th>
                  <th className="px-5 py-2.5 text-right font-medium">Output / 1M</th>
                  <th className="px-5 py-2.5" />
                </tr>
              </thead>
              <tbody>
                {visibleModels.map((m) => (
                  <tr key={m.id} className="border-b border-gray-300 last:border-0 hover:bg-background-200">
                    <td className="px-5 py-3 font-mono text-[13px] text-gray-1000">{m.id}</td>
                    <td className="px-5 py-3 text-gray-900">{m.provider}</td>
                    <td className="px-5 py-3 text-right tabular-nums text-gray-900">{m.context}</td>
                    <td className="px-5 py-3 text-right tabular-nums text-gray-900">
                      ${m.inPrice.toFixed(2)}
                    </td>
                    <td className="px-5 py-3 text-right tabular-nums text-gray-900">
                      ${m.outPrice.toFixed(2)}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <CopyButton value={m.id} label="model ID" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {tab === "budgets" && (
        <div className="flex flex-col gap-6">
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-4 p-5">
              <div>
                <p className="flex items-center gap-2 text-sm font-medium text-gray-1000">
                  <Zap size={15} /> Team Budget
                </p>
                <p className="mt-1 max-w-xl text-[13px] leading-relaxed text-gray-900">
                  When the budget is reached, further gateway requests are rejected with a 402
                  rather than silently running up a bill. Project budgets inherit this value unless
                  overridden.
                </p>
              </div>
              <Switch
                checked={budgetEnabled}
                onCheckedChange={(v) => {
                  setBudgetEnabled(v);
                  toast({ message: v ? "Budget enforcement enabled" : "Budget enforcement disabled" });
                }}
                label="Budget"
              />
            </div>

            {budgetEnabled && (
              <div className="border-t border-gray-400 p-5">
                <div className="mb-5 max-w-xs">
                  <Input
                    label="Monthly budget (USD)"
                    type="number"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    prefix="$"
                  />
                </div>

                <div className="mb-2 flex items-center justify-between text-[13px]">
                  <span className="text-gray-900">
                    ${data.totalSpend.toFixed(2)} of ${Number(budget).toFixed(2)}
                  </span>
                  <span className={budgetPct > 90 ? "text-red-900" : "text-gray-700"}>
                    {budgetPct.toFixed(1)}%
                  </span>
                </div>
                <Progress value={budgetPct} />

                <div className="mt-5 flex flex-wrap gap-2">
                  {[50, 75, 90].map((t) => (
                    <Badge
                      key={t}
                      variant={budgetPct >= t ? "amber-subtle" : "gray-subtle"}
                    >
                      {t}% alert {budgetPct >= t ? "triggered" : "armed"}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </Card>

          <Card>
            <div className="border-b border-gray-400 px-5 py-3.5">
              <h2 className="text-sm font-medium text-gray-1000">Per-project budgets</h2>
            </div>
            <div className="divide-y divide-gray-300">
              {store.teamProjects.slice(0, 5).map((p, i) => (
                <div key={p.id} className="flex items-center justify-between gap-4 px-5 py-3.5">
                  <span className="text-[13px] text-gray-1000">{p.name}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-[13px] text-gray-900">
                      ${((data.totalSpend / 5) * (1 - i * 0.15)).toFixed(2)}
                    </span>
                    <Badge variant="gray-subtle">Inherits team</Badge>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {tab === "keys" && (
        <div className="flex flex-col gap-6">
          <Card>
            <div className="border-b border-gray-400 px-5 py-3.5">
              <h2 className="flex items-center gap-2 text-sm font-medium text-gray-1000">
                <Key size={15} /> Gateway API Key
              </h2>
            </div>
            <div className="p-5">
              <p className="mb-4 text-[13px] leading-relaxed text-gray-900">
                This key is injected as <code className="font-mono">AI_GATEWAY_API_KEY</code> into
                every deployment on this team. Use it directly when calling the gateway from outside
                Vercel.
              </p>

              <div className="flex max-w-2xl items-center gap-2 rounded-lg border border-gray-400 bg-background-200 px-3 py-2.5">
                <code className="min-w-0 flex-1 truncate font-mono text-[13px] text-gray-1000">
                  {keyRevealed ? apiKey : `vck_${"•".repeat(32)}`}
                </code>
                <Button variant="tertiary" size="tiny" onClick={() => setKeyRevealed((r) => !r)}>
                  {keyRevealed ? "Hide" : "Reveal"}
                </Button>
                <CopyButton value={apiKey} label="API key" />
              </div>

              <Button
                variant="secondary"
                className="mt-5"
                onClick={() => toast({ message: "API key rotated", type: "success" })}
              >
                Rotate Key
              </Button>
            </div>
          </Card>

          <Card>
            <div className="border-b border-gray-400 px-5 py-3.5">
              <h2 className="flex items-center gap-2 text-sm font-medium text-gray-1000">
                <Sparkles size={15} /> Quickstart
              </h2>
            </div>
            <pre className="overflow-x-auto p-5 font-mono text-[13px] leading-relaxed text-gray-1000">
              {`import { streamText } from "ai";

const result = streamText({
  model: "anthropic/claude-opus-5",
  prompt: "Explain Fluid compute in two sentences.",
  providerOptions: {
    gateway: { fallbacks: ["openai/gpt-5"] },
  },
});

for await (const chunk of result.textStream) {
  process.stdout.write(chunk);
}`}
            </pre>
          </Card>
        </div>
      )}

      <Note type="info" className="mt-6">
        Figures on this page are generated deterministically from the team ID. No model provider is
        contacted.
      </Note>
    </div>
  );
}
