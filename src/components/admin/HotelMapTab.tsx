import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  AlertTriangle,
  Box,
  Building2,
  LayoutGrid,
  Layers,
  Maximize2,
  Minimize2,
  RefreshCw,
} from "lucide-react";
import { apiFetch } from "../../lib/api";
import { humanizeError } from "../../lib/errorMessages";
import { Button, Card, EmptyState, SectionHeader, Skeleton } from "./ui";
import HotelMapSummaryBar from "./hotel-map/HotelMapSummaryBar";
import HotelBuildingView from "./hotel-map/HotelBuildingView";
import RoomDetailDrawer from "./hotel-map/RoomDetailDrawer";
import {
  unitFingerprint,
  type HotelMapResponse,
  type HotelMapUnit,
  type HotelUnitState,
  type UnitInsightResponse,
} from "./hotel-map/types";

const HotelBuilding3D = lazy(() => import("./hotel-map/HotelBuildingModel"));

type MapViewMode = "both" | "3d" | "2d";

interface HotelMapTabProps {
  onNavigateTab?: (tab: "recovery" | "maintenance") => void;
  canAccessRecovery?: boolean;
  canAccessMaintenance?: boolean;
}

interface InsightCacheEntry {
  fingerprint: string;
  data: UnitInsightResponse | null;
  error: string | null;
}

const POLL_INTERVAL_MS = 20_000;

export default function HotelMapTab({
  onNavigateTab,
  canAccessRecovery = false,
  canAccessMaintenance = false,
}: HotelMapTabProps) {
  const [mapData, setMapData] = useState<HotelMapResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [fatalError, setFatalError] = useState<string | null>(null);
  const [refreshWarning, setRefreshWarning] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const [activeFilter, setActiveFilter] = useState<HotelUnitState | null>(null);
  const [selectedUnitId, setSelectedUnitId] = useState<string | null>(null);
  const [presentationMode, setPresentationMode] = useState(false);
  const [viewMode, setViewMode] = useState<MapViewMode>("both");
  const [changedUnitIds, setChangedUnitIds] = useState<Set<string>>(() => new Set());

  const [lastUpdatedAt, setLastUpdatedAt] = useState<number | null>(null);
  const [secondsAgo, setSecondsAgo] = useState(0);

  // In-memory insight cache keyed by unit_id with unit data fingerprint
  const [insightCache, setInsightCache] = useState<Record<string, InsightCacheEntry>>({});
  const [insightRetryNonce, setInsightRetryNonce] = useState(0);

  const prevStatesRef = useRef<Map<string, HotelUnitState>>(new Map());
  const hasLoadedRef = useRef(false);
  const clearChangeTimerRef = useRef<number | null>(null);

  const applyMapResponse = useCallback((next: HotelMapResponse) => {
    const nextStates = new Map<string, HotelUnitState>();
    const changed = new Set<string>();

    for (const fl of next.floors) {
      for (const u of fl.units) {
        nextStates.set(u.unit_id, u.state);
        const prev = prevStatesRef.current.get(u.unit_id);
        if (prev && prev !== u.state) {
          changed.add(u.unit_id);
        }
      }
    }
    prevStatesRef.current = nextStates;

    if (changed.size > 0) {
      setChangedUnitIds(changed);
      if (clearChangeTimerRef.current) {
        window.clearTimeout(clearChangeTimerRef.current);
      }
      clearChangeTimerRef.current = window.setTimeout(() => {
        setChangedUnitIds(new Set());
      }, 2200);
    }

    hasLoadedRef.current = true;
    setMapData(next);
    setFatalError(null);
    setRefreshWarning(null);
    setLastUpdatedAt(Date.now());
    setSecondsAgo(0);
  }, []);

  const handleMapError = useCallback((err: unknown) => {
    const msg = humanizeError(err, "admin").message;
    if (hasLoadedRef.current) {
      setRefreshWarning(
        `Actualizarea automată a eșuat (${msg}). Se afișează ultima hartă disponibilă.`,
      );
    } else {
      setFatalError(msg);
    }
  }, []);

  const fetchMapManually = useCallback(
    async (isBackground: boolean) => {
      if (isBackground || hasLoadedRef.current) {
        setRefreshing(true);
      } else {
        setLoading(true);
        setFatalError(null);
      }
      try {
        const data = await apiFetch<HotelMapResponse>("/api/hotel-map");
        applyMapResponse(data);
      } catch (err: unknown) {
        handleMapError(err);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [applyMapResponse, handleMapError],
  );

  // Initial fetch + 20s polling paused when document is hidden
  useEffect(() => {
    let active = true;
    let intervalId: number | null = null;

    const loadOnce = () => {
      apiFetch<HotelMapResponse>("/api/hotel-map")
        .then((data) => {
          if (active) applyMapResponse(data);
        })
        .catch((err: unknown) => {
          if (active) handleMapError(err);
        })
        .finally(() => {
          if (active) {
            setLoading(false);
            setRefreshing(false);
          }
        });
    };

    const startPolling = () => {
      if (intervalId !== null) window.clearInterval(intervalId);
      intervalId = window.setInterval(() => {
        if (!document.hidden && active) {
          setRefreshing(true);
          loadOnce();
        }
      }, POLL_INTERVAL_MS);
    };

    const stopPolling = () => {
      if (intervalId !== null) {
        window.clearInterval(intervalId);
        intervalId = null;
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        stopPolling();
      } else if (active) {
        setRefreshing(true);
        loadOnce();
        startPolling();
      }
    };

    loadOnce();
    if (!document.hidden) startPolling();
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      active = false;
      stopPolling();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (clearChangeTimerRef.current) {
        window.clearTimeout(clearChangeTimerRef.current);
      }
    };
  }, [applyMapResponse, handleMapError]);

  // "Actualizat acum X secunde" live ticker
  useEffect(() => {
    if (lastUpdatedAt === null) return;
    const id = window.setInterval(() => {
      setSecondsAgo(Math.max(0, Math.floor((Date.now() - lastUpdatedAt) / 1000)));
    }, 1000);
    return () => window.clearInterval(id);
  }, [lastUpdatedAt]);

  // Escape exits presentation mode when no room drawer is open
  useEffect(() => {
    if (!presentationMode) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !selectedUnitId) {
        setPresentationMode(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [presentationMode, selectedUnitId]);

  const selectedUnit = useMemo<HotelMapUnit | null>(() => {
    if (!selectedUnitId || !mapData) return null;
    for (const fl of mapData.floors) {
      const found = fl.units.find((u) => u.unit_id === selectedUnitId);
      if (found) return found;
    }
    return null;
  }, [selectedUnitId, mapData]);

  const selectedUnitFp = useMemo(
    () => (selectedUnit ? unitFingerprint(selectedUnit) : null),
    [selectedUnit],
  );

  const cachedInsightEntry =
    selectedUnit && selectedUnitFp
      ? insightCache[selectedUnit.unit_id]?.fingerprint === selectedUnitFp
        ? insightCache[selectedUnit.unit_id]
        : null
      : null;

  // Fetch insight ONLY when a room is opened and not cached for its current fingerprint
  useEffect(() => {
    if (!selectedUnit || !selectedUnitFp || cachedInsightEntry) return;
    let active = true;
    const unitId = selectedUnit.unit_id;
    const fp = selectedUnitFp;

    apiFetch<UnitInsightResponse>(
      `/api/hotel-map/units/${encodeURIComponent(unitId)}/insight`,
    )
      .then((res) => {
        if (!active) return;
        setInsightCache((prev) => ({
          ...prev,
          [unitId]: { fingerprint: fp, data: res, error: null },
        }));
      })
      .catch((err: unknown) => {
        if (!active) return;
        setInsightCache((prev) => ({
          ...prev,
          [unitId]: {
            fingerprint: fp,
            data: null,
            error: humanizeError(err, "admin").message,
          },
        }));
      });

    return () => {
      active = false;
    };
  }, [selectedUnit, selectedUnitFp, cachedInsightEntry, insightRetryNonce]);

  const handleRetryInsight = () => {
    if (!selectedUnit) return;
    const unitId = selectedUnit.unit_id;
    setInsightCache((prev) => {
      const next = { ...prev };
      delete next[unitId];
      return next;
    });
    setInsightRetryNonce((n) => n + 1);
  };

  const togglePresentationMode = () => {
    setPresentationMode((prev) => {
      const next = !prev;
      if (next) {
        document.documentElement.requestFullscreen?.().catch(() => {});
      } else if (document.fullscreenElement) {
        document.exitFullscreen?.().catch(() => {});
      }
      return next;
    });
  };

  const totalUnits = useMemo(
    () => (mapData ? mapData.floors.reduce((acc, f) => acc + f.units.length, 0) : 0),
    [mapData],
  );

  const handleToggleFilter = (state: HotelUnitState) => {
    setActiveFilter((prev) => (prev === state ? null : state));
  };

  const mapContent = (
    <div className="space-y-5">
      <SectionHeader
        eyebrow="Operare live · Digital Twin"
        title="Harta hotelului"
        description="Starea fiecărei camere în timp real, pe etaje. Apasă pe un indicator pentru filtrare sau pe o cameră pentru detalii."
        action={
          <div className="flex flex-wrap items-center gap-2">
            {lastUpdatedAt !== null && (
              <span
                role="status"
                aria-live="off"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white px-3 py-2 text-[11.5px] font-semibold text-slate-600 tabular-nums"
              >
                <span className="h-2 w-2 rounded-full bg-emerald-500 motion-safe:animate-pulse" />
                Actualizat acum {secondsAgo}{" "}
                {secondsAgo === 1 ? "secundă" : "secunde"}
              </span>
            )}
            <div
              className="inline-flex items-center rounded-xl border border-slate-200/90 bg-slate-100/90 p-1"
              role="group"
              aria-label="Mod vizualizare hartă"
            >
              {(
                [
                  { key: "both", label: "3D + Grilă", icon: Layers },
                  { key: "3d", label: "3D", icon: Box },
                  { key: "2d", label: "2D", icon: LayoutGrid },
                ] as const
              ).map((m) => {
                const Icon = m.icon;
                const active = viewMode === m.key;
                return (
                  <button
                    key={m.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setViewMode(m.key)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11.5px] font-bold transition cursor-pointer border-none ${
                      active
                        ? "bg-[#0f2950] text-white shadow-xs"
                        : "bg-transparent text-slate-600 hover:text-[#0f2950]"
                    }`}
                  >
                    <Icon size={13} aria-hidden="true" />
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>
            <Button
              size="sm"
              variant="ghost"
              disabled={refreshing}
              onClick={() => void fetchMapManually(true)}
              aria-label="Reîmprospătează harta"
            >
              <RefreshCw
                size={14}
                className={refreshing ? "animate-spin" : ""}
                aria-hidden="true"
              />
              Reîmprospătează
            </Button>
            <Button
              size="sm"
              variant={presentationMode ? "primary" : "ghost"}
              onClick={togglePresentationMode}
            >
              {presentationMode ? (
                <>
                  <Minimize2 size={14} aria-hidden="true" />
                  Ieși din prezentare
                </>
              ) : (
                <>
                  <Maximize2 size={14} aria-hidden="true" />
                  Mod prezentare
                </>
              )}
            </Button>
          </div>
        }
      />

      {refreshWarning && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300/90 bg-amber-50 px-4 py-2.5 text-[12.5px] font-semibold text-amber-900"
        >
          <span className="flex items-center gap-2">
            <AlertTriangle size={15} className="shrink-0 text-amber-600" aria-hidden="true" />
            <span>{refreshWarning}</span>
          </span>
          <button
            type="button"
            onClick={() => void fetchMapManually(true)}
            className="rounded-lg border border-amber-300 bg-white px-3 py-1 text-[11.5px] font-bold text-amber-900 hover:bg-amber-100/60 cursor-pointer shrink-0"
          >
            Încearcă din nou
          </button>
        </div>
      )}

      {loading ? (
        <div className="space-y-4" role="status" aria-live="polite">
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-[74px] rounded-2xl" />
            ))}
          </div>
          <Card className="p-5 space-y-4">
            <Skeleton className="h-14 w-full rounded-xl" />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <Skeleton key={i} className="h-28 rounded-2xl" />
              ))}
            </div>
          </Card>
          <span className="sr-only">Se încarcă harta hotelului…</span>
        </div>
      ) : fatalError ? (
        <Card className="p-8 text-center">
          <div role="alert" className="mx-auto max-w-md space-y-3">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <AlertTriangle size={22} aria-hidden="true" />
            </span>
            <h3 className="m-0 text-[16px] font-extrabold text-[#0f2950]">
              Nu am putut încărca harta hotelului
            </h3>
            <p className="m-0 text-[13px] text-slate-600 leading-relaxed">{fatalError}</p>
            <div className="pt-2">
              <Button size="sm" variant="primary" onClick={() => void fetchMapManually(false)}>
                <RefreshCw size={14} aria-hidden="true" />
                Încearcă din nou
              </Button>
            </div>
          </div>
        </Card>
      ) : !mapData || totalUnits === 0 ? (
        <Card className="p-8">
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-[#0284c7]">
            <Building2 size={22} aria-hidden="true" />
          </div>
          <EmptyState
            title="Nu există camere configurate pe hartă"
            hint="Adaugă unități fizice în secțiunea Unități fizice pentru a le vedea live pe etaje."
          />
        </Card>
      ) : (
        <>
          <HotelMapSummaryBar
            summary={mapData.summary}
            activeFilter={activeFilter}
            onToggleFilter={handleToggleFilter}
            onClearFilter={() => setActiveFilter(null)}
          />

          {(viewMode === "both" || viewMode === "3d") && (
            <Suspense
              fallback={
                <Skeleton className="h-[430px] sm:h-[540px] w-full rounded-[26px]" />
              }
            >
              <HotelBuilding3D
                floors={mapData.floors}
                activeFilter={activeFilter}
                selectedUnitId={selectedUnitId}
                onSelectUnit={(u) => setSelectedUnitId(u.unit_id)}
                tall={viewMode === "3d" || presentationMode}
              />
            </Suspense>
          )}

          {(viewMode === "both" || viewMode === "2d") && (
            <HotelBuildingView
              floors={mapData.floors}
              activeFilter={activeFilter}
              selectedUnitId={selectedUnitId}
              changedUnitIds={changedUnitIds}
              onSelectUnit={(u) => setSelectedUnitId(u.unit_id)}
            />
          )}
        </>
      )}
    </div>
  );

  return (
    <>
      {presentationMode
        ? createPortal(
            <div
              className="fixed inset-0 z-[9500] overflow-y-auto bg-[#f5f8fc] px-4 py-5 sm:px-8 sm:py-6"
              role="region"
              aria-label="Harta hotelului în mod prezentare"
            >
              <div className="mx-auto w-full max-w-[1440px]">{mapContent}</div>
            </div>,
            document.body,
          )
        : mapContent}

      <RoomDetailDrawer
        unit={selectedUnit}
        insight={cachedInsightEntry?.data ?? null}
        insightLoading={Boolean(selectedUnit && !cachedInsightEntry)}
        insightError={cachedInsightEntry?.error ?? null}
        onRetryInsight={handleRetryInsight}
        onClose={() => setSelectedUnitId(null)}
        canAccessRecovery={canAccessRecovery}
        canAccessMaintenance={canAccessMaintenance}
        onNavigateTab={(targetTab) => {
          setPresentationMode(false);
          onNavigateTab?.(targetTab);
        }}
      />
    </>
  );
}
