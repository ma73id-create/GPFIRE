import { useEffect, useState } from 'react';
import {
  Copy,
  Check,
  Download,
  FileCode2,
  MonitorDown,
  Smartphone,
  Share,
  PlusSquare,
  PackageCheck,
} from 'lucide-react';
import type { DeliverableFile } from '../shared/types.ts';
import { PWAInstallButton } from './PWAInstallButton.tsx';

export function DeliverablesView() {
  const [files, setFiles] = useState<DeliverableFile[]>([]);
  const [selectedId, setSelectedId] = useState<string>('bat');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [downloadingBundle, setDownloadingBundle] = useState(false);
  const [bundleError, setBundleError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/deliverables')
      .then((res) => {
        if (!res.ok) throw new Error('Unable to load packaging files.');
        return res.json();
      })
      .then((data) => {
        if (!active) return;
        const list: DeliverableFile[] = data.files || [];
        setFiles(list);
        if (list.length > 0 && !list.some((f) => f.id === selectedId)) {
          setSelectedId(list[0].id);
        }
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Load error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const currentFile = files.find((f) => f.id === selectedId) || files[0];

  const handleCopy = async (file: DeliverableFile) => {
    try {
      await navigator.clipboard.writeText(file.content);
      setCopiedId(file.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setCopiedId(null);
    }
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      setCopiedUrl(false);
    }
  };

  const handleDownload = (file: DeliverableFile) => {
    const blob = new Blob([file.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = file.label.includes('/') ? file.label.split('/').pop() || file.label : file.label;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleDownloadBundle = async () => {
    setDownloadingBundle(true);
    setBundleError(null);
    try {
      const res = await fetch('/api/deliverables/bundle');
      if (!res.ok) {
        throw new Error('Unable to generate Windows 64-bit package archive.');
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'GPFIRE_v3.0_Windows_x64_Package.zip';
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setBundleError(err instanceof Error ? err.message : 'Download failed.');
    } finally {
      setDownloadingBundle(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Direct Export & Mobile Install Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Windows 64-bit Package Card */}
        <section className="app-surface border app-border rounded-lg p-5 flex flex-col justify-between gap-4">
          <div className="space-y-2.5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-md brand-tint-bg border brand-soft-border flex items-center justify-center shrink-0">
                  <MonitorDown className="w-4 h-4 brand-text" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold app-text">
                    Windows 64-bit Installer Package
                  </h2>
                  <p className="text-[11px] app-text-muted">
                    Builds direct-install <span className="font-mono-num">GPFIRE_v3.0_Setup.exe</span> &amp; portable <span className="font-mono-num">GPFIRE.exe</span>
                  </p>
                </div>
              </div>
            </div>

            <p className="text-xs app-text-secondary leading-relaxed">
              This cloud environment cannot directly compile native Windows binaries, so this ZIP
              bundles everything needed to produce the x64 installer in one step: FastAPI backend,
              web UI, custom <span className="font-mono-num">GPFIRE.ico</span>, Inno Setup 6
              script, double-click <span className="font-mono-num">BUILD_WINDOWS_EXE.bat</span>,
              and a GitHub Actions cloud-build workflow.
            </p>

            <ul className="space-y-1 text-xs app-text-secondary">
              <li className="flex items-center gap-2">
                <PackageCheck className="w-3.5 h-3.5 brand-text shrink-0" />
                <span>Double-click <span className="font-mono-num font-medium">packaging\BUILD_WINDOWS_EXE.bat</span> on Windows 10/11 (64-bit)</span>
              </li>
              <li className="flex items-center gap-2">
                <PackageCheck className="w-3.5 h-3.5 brand-text shrink-0" />
                <span>Or run GitHub Actions workflow <span className="font-mono-num font-medium">build-windows-exe.yml</span> for zero local install</span>
              </li>
              <li className="flex items-center gap-2">
                <PackageCheck className="w-3.5 h-3.5 brand-text shrink-0" />
                <span>Preserves <span className="font-mono-num">green_pen_projects.db</span> &amp; <span className="font-mono-num">uploads/</span> across upgrades</span>
              </li>
            </ul>

            {bundleError && (
              <p className="text-xs text-red-700 dark:text-red-400 font-medium">{bundleError}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2 border-t app-border">
            <button
              type="button"
              onClick={() => void handleDownloadBundle()}
              disabled={downloadingBundle}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-md brand-bg brand-bg-hover transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60"
            >
              <Download className="w-3.5 h-3.5" />
              {downloadingBundle ? 'Preparing Package...' : 'Download Windows x64 Package (.zip)'}
            </button>
          </div>
        </section>

        {/* iPhone / iPad & Mobile PWA Card */}
        <section className="app-surface border app-border rounded-lg p-5 flex flex-col justify-between gap-4">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-md brand-tint-bg border brand-soft-border flex items-center justify-center shrink-0">
                <Smartphone className="w-4 h-4 brand-text" />
              </div>
              <div>
                <h2 className="text-sm font-semibold app-text">
                  Use GPFIRE on iPhone / iPad &amp; Android
                </h2>
                <p className="text-[11px] app-text-muted">
                  Installable Progressive Web App (PWA) with home-screen icon &amp; offline caching
                </p>
              </div>
            </div>

            <p className="text-xs app-text-secondary leading-relaxed">
              Yes — you can run GPFIRE directly on iPhone right now. Open this app URL in{' '}
              <strong>Safari</strong> and add it to your home screen for full-screen, app-like
              access with no App Store download required.
            </p>

            <ol className="space-y-1.5 text-xs app-text-secondary">
              <li className="flex items-center gap-2">
                <span className="font-mono-num font-semibold brand-text">1.</span>
                <span>Open the GPFIRE link in <strong>Safari</strong> on iPhone / iPad</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="font-mono-num font-semibold brand-text">2.</span>
                <span className="inline-flex flex-wrap items-center gap-1">
                  Tap <Share className="w-3.5 h-3.5 brand-text" /> <strong>Share</strong> in the bottom toolbar
                </span>
              </li>
              <li className="flex items-center gap-2">
                <span className="font-mono-num font-semibold brand-text">3.</span>
                <span className="inline-flex flex-wrap items-center gap-1">
                  Tap <PlusSquare className="w-3.5 h-3.5 brand-text" /> <strong>Add to Home Screen</strong> → <strong>Add</strong>
                </span>
              </li>
            </ol>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2 border-t app-border">
            <PWAInstallButton variant="card" />
            <button
              type="button"
              onClick={() => void handleCopyUrl()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold app-text app-surface border app-border-strong rounded-md app-row-hover transition-colors cursor-pointer whitespace-nowrap"
            >
              {copiedUrl ? (
                <>
                  <Check className="w-3.5 h-3.5 brand-text" /> Link Copied
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" /> Copy App URL
                </>
              )}
            </button>
          </div>
        </section>
      </div>

      {/* Inspect Individual Source & Packaging Scripts */}
      <section className="app-surface border app-border rounded-lg p-5">
        <div className="pb-4 border-b app-border">
          <h2 className="text-base font-semibold app-text">
            Desktop Packaging &amp; Python FastAPI Deliverables
          </h2>
          <p className="text-xs app-text-muted mt-0.5">
            Local FastAPI + SQLite + PyInstaller (x64) + Inno Setup 6 installer contract. Strictly preserves{' '}
            <span className="font-mono-num">green_pen_projects.db</span> and the{' '}
            <span className="font-mono-num">uploads/</span> directory across upgrades and uninstalls.
          </p>
        </div>

        {loading ? (
          <div className="py-12 text-center text-sm app-text-muted">Loading deliverables...</div>
        ) : error ? (
          <div className="py-12 text-center text-sm text-red-700 dark:text-red-400">{error}</div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-4">
            <div className="lg:col-span-4 space-y-2 max-h-[580px] overflow-auto pr-0.5">
              {files.map((file) => {
                const active = currentFile?.id === file.id;
                return (
                  <button
                    key={file.id}
                    type="button"
                    onClick={() => setSelectedId(file.id)}
                    className={`w-full text-left p-3 rounded-md border transition-colors cursor-pointer ${
                      active
                        ? 'brand-tint-bg brand-soft-border'
                        : 'app-border app-surface app-row-hover'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <FileCode2
                        className={`w-4 h-4 shrink-0 ${active ? 'brand-text' : 'app-text-muted'}`}
                      />
                      <span className="font-mono-num text-xs font-semibold app-text truncate">
                        {file.path}
                      </span>
                    </div>
                    <p className="text-xs app-text-secondary mt-1.5 leading-relaxed">
                      {file.description}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-8 flex flex-col border app-border rounded-md overflow-hidden bg-slate-950">
              {currentFile && (
                <>
                  <div className="flex items-center justify-between gap-3 px-4 py-2.5 bg-slate-900 border-b border-slate-800">
                    <div className="min-w-0">
                      <span className="font-mono-num text-xs font-semibold text-slate-100 block truncate">
                        {currentFile.path}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {currentFile.content.split('\n').length} lines · {currentFile.language}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleCopy(currentFile)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded bg-slate-800 text-slate-100 hover:bg-slate-700 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {copiedId === currentFile.id ? (
                          <>
                            <Check className="w-3.5 h-3.5" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" /> Copy
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDownload(currentFile)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded brand-bg brand-bg-hover transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Download className="w-3.5 h-3.5" /> Download
                      </button>
                    </div>
                  </div>
                  <pre className="p-4 text-xs font-mono-num text-slate-100 overflow-auto max-h-[540px] leading-relaxed">
                    <code>{currentFile.content}</code>
                  </pre>
                </>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
