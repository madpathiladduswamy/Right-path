import { AlertTriangle, RefreshCw } from "lucide-react";

interface FallbackNoticeProps {
  reason?: string;
  onRetry?: () => void;
  retrying?: boolean;
}

export function FallbackNotice({ reason, onRetry, retrying = false }: FallbackNoticeProps) {
  return (
    <div
      role="status"
      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-sm text-amber-950"
    >
      <div className="flex items-start gap-2.5">
        <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700 mt-0.5" aria-hidden="true" />
        <div>
          <span className="font-semibold">Offline Fallback Active: </span>
          <span>
            {reason ||
              "Live Gemini AI could not be reached. Structured starter guidance is displayed so you can keep working."}
          </span>
        </div>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          disabled={retrying}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${retrying ? "animate-spin" : ""}`} aria-hidden="true" />
          {retrying ? "Retrying..." : "Retry with Gemini AI"}
        </button>
      )}
    </div>
  );
}
