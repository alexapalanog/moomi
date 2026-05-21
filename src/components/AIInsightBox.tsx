'use client';

import { Sparkles, Loader2 } from 'lucide-react';

interface Props {
  loading: boolean;
  error?: string;
  children: React.ReactNode;
  label?: string;
  onRefresh?: () => void;
}

export default function AIInsightBox({ loading, error, children, label = 'AI Insight', onRefresh }: Props) {
  return (
    <div className="ai-box mt-4">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5 text-[#1F6F68] font-medium text-sm">
          <Sparkles size={15} />
          {label}
        </div>
        {onRefresh && !loading && (
          <button onClick={onRefresh} className="text-xs text-[#6B8C86] hover:text-[#1F6F68] underline underline-offset-2">
            Refresh
          </button>
        )}
      </div>

      {loading && (
        <div className="flex items-center gap-2 text-sm text-[#6B8C86] pulse-soft">
          <Loader2 size={14} className="animate-spin" />
          Analyzing your data…
        </div>
      )}

      {error && !loading && (
        <p className="text-sm text-[#C0392B]">
          AI insight unavailable. Check your OpenRouter API key in <code className="text-xs bg-[#F0F9F6] px-1 py-0.5 rounded">.env.local</code>.
        </p>
      )}

      {!loading && !error && (
        <div className="text-sm text-[#24312E] space-y-1">{children}</div>
      )}
    </div>
  );
}
