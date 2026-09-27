import React, { useState } from 'react';
import { Copy, Check, FileCode } from 'lucide-react';
import { ChangedFile } from '../../types';

interface CodeDiffViewerProps {
  diff?: string;
  changedFiles?: ChangedFile[];
  title?: string;
}

export const CodeDiffViewer: React.FC<CodeDiffViewerProps> = ({
  diff = `--- a/src/database/query.py
+++ b/src/database/query.py
@@ -137,8 +137,9 @@ def get_user_record_by_id(db_conn, user_id: str) -> Optional[dict]:
-    cursor.execute(f"SELECT * FROM users WHERE id = '{user_id}'")
+    query = "SELECT * FROM users WHERE id = %(id)s"
+    cursor.execute(query, {'id': user_id})`,
  changedFiles = [],
  title = 'Candidate Patch Diff',
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(diff);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const lines = diff.split('\n');

  return (
    <div className="bg-slate-900 dark:bg-[#0B0F17] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden font-mono text-xs shadow-xs">
      {/* Header bar */}
      <div className="bg-slate-800 dark:bg-[#111827] px-4 py-2.5 border-b border-slate-700 dark:border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileCode className="w-4 h-4 text-blue-400" />
          <span className="font-semibold text-white">{title}</span>
          {changedFiles.length > 0 && (
            <span className="text-slate-300 text-[11px] bg-slate-900/80 px-2 py-0.5 rounded border border-slate-700">
              {changedFiles[0].path} (+{changedFiles[0].additions} / -{changedFiles[0].deletions})
            </span>
          )}
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-700 hover:bg-slate-600 text-slate-200 hover:text-white transition-colors text-[11px] shadow-2xs font-semibold"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? 'Copied' : 'Copy Diff'}
        </button>
      </div>

      {/* Code diff lines */}
      <div className="overflow-x-auto p-2 bg-slate-950 dark:bg-[#090D14] leading-relaxed max-h-[460px] overflow-y-auto">
        <table className="w-full border-collapse">
          <tbody>
            {lines.map((line, idx) => {
              const isAddition = line.startsWith('+') && !line.startsWith('+++');
              const isDeletion = line.startsWith('-') && !line.startsWith('---');
              const isHeader = line.startsWith('@@') || line.startsWith('---') || line.startsWith('+++');

              let rowClass = 'text-slate-300 hover:bg-slate-800/40';
              let markerColor = 'text-slate-400';

              if (isAddition) {
                rowClass = 'bg-emerald-950/50 text-emerald-300 font-medium';
                markerColor = 'text-emerald-400 font-bold';
              } else if (isDeletion) {
                rowClass = 'bg-rose-950/50 text-rose-300 line-through opacity-85';
                markerColor = 'text-rose-400 font-bold';
              } else if (isHeader) {
                rowClass = 'bg-slate-900/90 text-blue-300 font-semibold border-y border-slate-800/80 py-1';
              }

              return (
                <tr key={idx} className={`${rowClass} transition-colors select-text`}>
                  <td className="w-10 text-right pr-3 pl-2 py-0.5 text-slate-500 select-none text-[11px] font-mono border-r border-slate-800/80">
                    {idx + 1}
                  </td>
                  <td className={`w-6 text-center select-none font-bold ${markerColor}`}>
                    {isAddition ? '+' : isDeletion ? '-' : isHeader ? '~' : ' '}
                  </td>
                  <td className="pl-2 pr-4 py-0.5 whitespace-pre font-mono">
                    {line.replace(/^[+-]/, '')}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
