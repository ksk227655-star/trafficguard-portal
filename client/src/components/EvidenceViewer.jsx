import React, { useState } from 'react';
import { Film, Image as ImageIcon, ExternalLink } from 'lucide-react';
import { resolveMediaUrl } from '../utils/formatters';

const EvidenceViewer = ({ files = [] }) => {
  const [selectedIndex, setSelectedIndex] = useState(0);

  if (!files || files.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 py-10 text-center text-xs text-slate-500">
        No photo or video evidence attached.
      </div>
    );
  }

  const activeFile = files[selectedIndex] || files[0];
  const activeUrl = resolveMediaUrl(activeFile.url);

  return (
    <div className="space-y-3">
      <div className="relative rounded-lg overflow-hidden border border-slate-200 bg-slate-900">
        {activeFile.mediaType === 'video' ? (
          <video
            key={activeUrl}
            src={activeUrl}
            controls
            className="w-full max-h-[360px] object-contain bg-black"
          />
        ) : (
          <img
            src={activeUrl}
            alt={activeFile.originalName || 'Violation evidence'}
            className="w-full max-h-[360px] object-contain bg-slate-950"
          />
        )}
        <div className="flex items-center justify-between px-3 py-2 bg-slate-900/95 text-slate-200 text-xs border-t border-slate-800">
          <div className="flex items-center gap-2 truncate">
            {activeFile.mediaType === 'video' ? <Film size={14} /> : <ImageIcon size={14} />}
            <span className="font-mono truncate">{activeFile.originalName}</span>
            <span className="text-slate-400">
              ({Math.max(1, Math.round((activeFile.size || 0) / 1024))} KB)
            </span>
          </div>
          <a
            href={activeUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-sky-300 hover:text-sky-200 shrink-0 ml-2"
          >
            <span>Open raw</span>
            <ExternalLink size={12} />
          </a>
        </div>
      </div>

      {files.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {files.map((file, idx) => (
            <button
              key={file.filename || idx}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors flex items-center gap-1.5 ${
                idx === selectedIndex
                  ? 'bg-civic-800 text-white border-civic-800'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
              }`}
            >
              {file.mediaType === 'video' ? <Film size={13} /> : <ImageIcon size={13} />}
              <span>Evidence #{idx + 1}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default EvidenceViewer;
