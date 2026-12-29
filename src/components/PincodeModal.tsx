import { useEffect, useMemo, useState } from 'react';
import { Check, CloudRain, MapPin, Navigation, Search, Sparkles, X, Zap } from 'lucide-react';
import {
  PINCODE_DIRECTORY,
  PINCODE_PRESETS,
  PLATFORMS,
  PincodePreset,
} from '../data/mockCatalog';
import { isValidIndianPincode, resolvePincodeProfile } from '../services/priceEngine';

interface PincodeModalProps {
  isOpen: boolean;
  currentProfile: PincodePreset;
  onClose: () => void;
  onSelectPincode: (pincode: string) => void;
}

export function PincodeModal({
  isOpen,
  currentProfile,
  onClose,
  onSelectPincode,
}: PincodeModalProps) {
  const [customPin, setCustomPin] = useState(currentProfile.pincode);
  const [directoryQuery, setDirectoryQuery] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setCustomPin(currentProfile.pincode);
      setDirectoryQuery('');
      setError('');
    }
  }, [isOpen, currentProfile.pincode]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  const matchingDirectory = useMemo(() => {
    const q = directoryQuery.trim().toLowerCase();
    const list = q
      ? PINCODE_DIRECTORY.filter((entry) =>
          `${entry.pincode} ${entry.area} ${entry.city} ${entry.state}`.toLowerCase().includes(q)
        )
      : PINCODE_DIRECTORY.slice(0, 12);
    return list.slice(0, 18);
  }, [directoryQuery]);

  if (!isOpen) return null;

  const trimmed = customPin.trim();
  const isCustomValid = isValidIndianPincode(trimmed);
  const previewProfile = isCustomValid ? resolvePincodeProfile(trimmed) : null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isCustomValid) {
      setError('Enter a valid 6-digit Indian pincode (starting with 1–8).');
      return;
    }
    onSelectPincode(trimmed);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-zinc-950/50 backdrop-blur-[2px] p-0 md:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pincode-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full md:max-w-xl rounded-t-2xl md:rounded-2xl border border-[#EAE6E1] bg-white p-5 shadow-xl dark:border-[#1E293B] dark:bg-[#131A26] animate-subtle-pop max-h-[90vh] overflow-y-auto terminal-scroll"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-orange-50 px-2.5 py-0.5 text-[11px] font-semibold text-orange-700 dark:border-orange-500/30 dark:bg-orange-500/15 dark:text-orange-300">
              <Navigation className="h-3 w-3" />
              Dark Store Location Engine • {PINCODE_DIRECTORY.length} Zones
            </div>
            <h2
              id="pincode-modal-title"
              className="mt-2 text-lg font-bold text-zinc-900 dark:text-white"
            >
              Select Delivery Pincode
            </h2>
            <p className="text-xs text-zinc-500 dark:text-slate-400">
              Updates hyperlocal ETAs, stock availability, Blinkit tier pricing, and surge/rain fees.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[#EAE6E1] p-1.5 text-zinc-500 hover:bg-orange-50 hover:text-orange-600 dark:border-[#243044] dark:text-slate-400 dark:hover:bg-[#1A2333] dark:hover:text-white active:scale-95 transition"
            aria-label="Close pincode modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Custom Pincode Input */}
        <form onSubmit={handleSubmit} className="mt-4">
          <label
            htmlFor="custom-pincode-input"
            className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-slate-400"
          >
            Custom 6-Digit Indian Pincode
          </label>
          <div className="mt-1.5 flex gap-2">
            <div className="relative flex-1">
              <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-orange-500" />
              <input
                id="custom-pincode-input"
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={customPin}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, '').slice(0, 6);
                  setCustomPin(val);
                  if (error) setError('');
                }}
                placeholder="e.g. 400050, 560038, 411028"
                className="w-full rounded-xl border border-[#DFDBD4] bg-[#FAF8F5] py-2.5 pl-9 pr-3 text-sm font-semibold tabular-nums text-zinc-900 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15 dark:border-[#243044] dark:bg-[#0B0F17] dark:text-white dark:focus:border-orange-400"
              />
            </div>
            <button
              type="submit"
              className="rounded-xl bg-orange-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-orange-700 active:scale-95 transition dark:bg-orange-500 dark:hover:bg-orange-400"
            >
              Apply PIN
            </button>
          </div>
          {error && <p className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>}

          {previewProfile && previewProfile.pincode !== currentProfile.pincode && (
            <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl border border-[#EAE6E1] bg-[#FAF8F5] px-3 py-2 text-xs dark:border-[#1E293B] dark:bg-[#0E141F]">
              <div className="flex items-center gap-2 min-w-0">
                <Sparkles className="h-3.5 w-3.5 text-orange-600 dark:text-orange-400 shrink-0" />
                <span className="font-semibold text-zinc-800 dark:text-slate-200 truncate">
                  {previewProfile.area}, {previewProfile.city} ({previewProfile.pincode})
                </span>
                <span className="rounded bg-orange-100 px-1.5 py-0.5 text-[10px] font-semibold text-orange-700 dark:bg-orange-500/15 dark:text-orange-300 shrink-0">
                  {previewProfile.blinkitTier}
                </span>
              </div>
              <span className="text-[11px] text-zinc-500 dark:text-slate-400 shrink-0">
                {previewProfile.weatherNote}
              </span>
            </div>
          )}
        </form>

        {/* Curated Presets */}
        <div className="mt-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-slate-400">
              Featured City Presets
            </span>
            <span className="text-[11px] text-zinc-500 dark:text-slate-400">Tap to switch</span>
          </div>

          <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
            {PINCODE_PRESETS.map((preset) => {
              const isSelected = currentProfile.pincode === preset.pincode;
              const minEta = Math.min(...Object.values(preset.baseEtas));
              const maxSurge = Math.max(...Object.values(preset.surgeFees));
              const fastestId = PLATFORMS.reduce((best, p) =>
                preset.baseEtas[p.id] < preset.baseEtas[best.id] ? p : best
              ).id;
              const fastestMeta = PLATFORMS.find((p) => p.id === fastestId);

              return (
                <button
                  key={preset.pincode}
                  type="button"
                  onClick={() => {
                    onSelectPincode(preset.pincode);
                    onClose();
                  }}
                  className={`group text-left rounded-xl border p-3 transition-all active:scale-[0.98] ${
                    isSelected
                      ? 'border-orange-400 bg-orange-50/75 dark:border-orange-500/50 dark:bg-orange-500/12'
                      : 'border-[#EAE6E1] bg-white hover:border-orange-300 hover:bg-[#FAF8F5] dark:border-[#1E293B] dark:bg-[#0E141F] dark:hover:border-orange-500/35'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-bold text-zinc-900 dark:text-white">
                          {preset.city}
                        </span>
                        <span className="tabular-nums rounded-md bg-[#F1ECE6] px-1.5 py-0.5 text-[11px] font-semibold text-zinc-600 dark:bg-[#1A2333] dark:text-slate-300">
                          {preset.pincode}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-slate-400 truncate">
                        {preset.area}
                      </p>
                    </div>
                    {isSelected && (
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-orange-600 text-white dark:bg-orange-500">
                        <Check className="h-3 w-3" strokeWidth={3} />
                      </span>
                    )}
                  </div>

                  <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px]">
                    <span className="inline-flex items-center gap-1 font-semibold text-orange-600 dark:text-orange-400 tabular-nums">
                      <Zap className="h-3 w-3" />
                      {fastestMeta?.shortName} {minEta}m
                    </span>
                    {preset.hasRainSurge ? (
                      <span className="inline-flex items-center gap-1 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-500/15 dark:text-amber-300 tabular-nums">
                        <CloudRain className="h-2.5 w-2.5" />
                        Surge up to ₹{maxSurge}
                      </span>
                    ) : (
                      <span className="rounded bg-emerald-50 border border-emerald-200/70 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/15 dark:text-emerald-300">
                        No Surge
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Searchable 213-Pincode Dataset Directory */}
        <div className="mt-5 border-t border-[#EAE6E1] pt-4 dark:border-[#1E293B]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-slate-400">
              Search {PINCODE_DIRECTORY.length} Dataset Localities
            </span>
          </div>

          <div className="mt-2 relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={directoryQuery}
              onChange={(e) => setDirectoryQuery(e.target.value)}
              placeholder="Search Indiranagar, Sahakar Nagar, Juhu, Jaipur, Kochi..."
              className="w-full rounded-xl border border-[#DFDBD4] bg-[#FAF8F5] py-2 pl-8 pr-3 text-xs font-medium text-zinc-900 outline-none focus:border-orange-500 dark:border-[#243044] dark:bg-[#0B0F17] dark:text-white dark:focus:border-orange-400"
            />
          </div>

          <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-44 overflow-y-auto terminal-scroll pr-1">
            {matchingDirectory.map((entry) => {
              const active = currentProfile.pincode === entry.pincode;
              return (
                <button
                  key={entry.pincode}
                  type="button"
                  onClick={() => {
                    onSelectPincode(entry.pincode);
                    onClose();
                  }}
                  className={`flex items-center justify-between gap-2 rounded-xl border px-2.5 py-2 text-left transition active:scale-[0.98] ${
                    active
                      ? 'border-orange-400 bg-orange-50/75 dark:border-orange-500/45 dark:bg-orange-500/12'
                      : 'border-[#EAE6E1] bg-[#FAF8F5] hover:border-orange-300 dark:border-[#1E293B] dark:bg-[#0E141F] dark:hover:border-orange-500/35'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-zinc-900 dark:text-white truncate">
                        {entry.city}
                      </span>
                      <span className="tabular-nums text-[10px] font-semibold text-zinc-500 dark:text-slate-400">
                        {entry.pincode}
                      </span>
                    </div>
                    <p className="text-[10px] text-zinc-500 dark:text-slate-400 truncate">
                      {entry.area}
                    </p>
                  </div>
                  <span className="shrink-0 rounded bg-[#EFEAE3] px-1.5 py-0.5 text-[9px] font-bold text-zinc-700 dark:bg-[#1A2333] dark:text-slate-300 tabular-nums">
                    ~{Math.round(entry.observedAvgEta)}m
                  </span>
                </button>
              );
            })}
            {matchingDirectory.length === 0 && (
              <p className="col-span-2 py-3 text-center text-xs text-zinc-500 dark:text-slate-400">
                No locality match found. Enter any 6-digit PIN above to resolve directly.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
