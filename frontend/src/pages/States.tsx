import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { MapContainer, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet.markercluster/dist/MarkerCluster.css";
import "leaflet.markercluster/dist/MarkerCluster.Default.css";
import "leaflet.markercluster";
import "leaflet/dist/leaflet.css";
import PageHeader from "@/components/common/PageHeader";
import SectionCard from "@/components/common/SectionCard";
import { ErrorState, LoadingState } from "@/components/common/states";
import { IconSearch } from "@/components/common/icons";
import {
  INDIA_DATA_ATTRIBUTION,
  INDIA_DATA_COPYRIGHT_URL,
  INDIA_DATA_EXTRACT_DATE,
  INDIA_DATA_LICENSE,
  INDIA_DATA_LICENSE_URL,
  INDIA_DATA_NOTE,
  INDIA_STATES,
  type StateHospitalData,
} from "@/data/indiaStates";
import { filterStateHospitals, resolveStateSlug, stateBounds } from "@/utils/stateHospitals";
import { fmtInt } from "@/utils/format";

const TILE = {
  url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
  attribution:
    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
};

const INDIA_CENTER: [number, number] = [22.5, 79.5];

function FrameState({ data }: { data: StateHospitalData | null }) {
  const map = useMap();
  useEffect(() => {
    if (!data) return;
    const b = stateBounds(data.hospitals);
    if (!b) return;
    if (data.hospitals.length === 1) {
      map.setView(b.center, 12);
    } else {
      map.fitBounds(
        [
          [b.minLa, b.minLo],
          [b.maxLa, b.maxLo],
        ],
        { padding: [24, 24] },
      );
    }
  }, [data, map]);
  return null;
}

function StateMarkers({ data, query }: { data: StateHospitalData; query: string }) {
  const map = useMap();
  const filtered = useMemo(
    () => filterStateHospitals(data.hospitals, query),
    [data, query],
  );

  useEffect(() => {
    const group = L.markerClusterGroup({
      maxClusterRadius: 50,
      showCoverageOnHover: false,
      spiderfyOnMaxZoom: true,
      disableClusteringAtZoom: 14,
      zoomToBoundsOnClick: true,
      chunkedLoading: true,
      iconCreateFunction: (cluster) =>
        L.divIcon({
          html: `<span class="hi-cluster">${cluster.getChildCount()}</span>`,
          className: "hi-cluster-wrapper",
          iconSize: [36, 36],
        }),
    });
    for (const h of filtered) {
      const marker = L.circleMarker([h.la, h.lo], {
        radius: 5,
        weight: 1,
        color: "#6366F1",
        fillColor: "#818CF8",
        fillOpacity: 0.75,
      });
      marker.bindTooltip(
        `<span style="font-size:11px">${escapeHtml(h.n ?? "Unnamed hospital")}</span>`,
        { direction: "top", opacity: 1, offset: [0, -8] },
      );
      group.addLayer(marker);
    }
    map.addLayer(group);
    return () => {
      map.removeLayer(group);
    };
  }, [filtered, map]);

  return null;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const DEFAULT_SLUG = "maharashtra";
const STATE_SLUGS = INDIA_STATES.map((s) => s.slug);

export default function States() {
  // The selected state and search live in the URL, so a shared link or a
  // refresh reopens the same view instead of resetting to the default state.
  const [searchParams, setSearchParams] = useSearchParams();
  const slug = resolveStateSlug(searchParams.get("state"), STATE_SLUGS, DEFAULT_SLUG);
  const query = searchParams.get("q") ?? "";
  const [data, setData] = useState<StateHospitalData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const requestRef = useRef(0);

  // One updater per user action: two setSearchParams calls in the same event
  // each start from the pre-event params, so the second silently undoes the first.
  const updateParams = useCallback(
    (mutate: (params: URLSearchParams) => void) => {
      setSearchParams(
        (prev) => {
          const params = new URLSearchParams(prev);
          mutate(params);
          return params;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const setSlug = useCallback(
    (next: string) => {
      updateParams((params) => {
        params.set("state", next);
        params.delete("q");
      });
    },
    [updateParams],
  );

  const setQuery = useCallback(
    (next: string) => {
      updateParams((params) => {
        if (next) params.set("q", next);
        else params.delete("q");
      });
    },
    [updateParams],
  );

  // Canonicalise the URL once so the address bar is always shareable.
  useEffect(() => {
    if (searchParams.get("state") !== slug) {
      const params = new URLSearchParams(searchParams);
      params.set("state", slug);
      setSearchParams(params, { replace: true });
    }
  }, [searchParams, setSearchParams, slug]);

  useEffect(() => {
    const requestId = ++requestRef.current;
    setLoading(true);
    setError(null);
    fetch(`/data/states/${slug}.json`)
      .then((r) => {
        if (!r.ok) throw new Error(`Failed to load state data (${r.status})`);
        return r.json() as Promise<StateHospitalData>;
      })
      .then((d) => {
        if (requestRef.current === requestId) {
          setData(d);
          setLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (requestRef.current === requestId) {
          setError(err instanceof Error ? err.message : "Failed to load state data.");
          setLoading(false);
        }
      });
  }, [slug]);

  const filteredCount = useMemo(
    () => (data ? filterStateHospitals(data.hospitals, query).length : 0),
    [data, query],
  );
  const namedCount = useMemo(
    () => (data ? data.hospitals.filter((h) => h.n != null).length : 0),
    [data],
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title="National Hospital Explorer"
        subtitle="Real hospital locations across all 36 states & union territories of India"
      />

      <div className="flex flex-wrap items-center gap-3">
        <select
          value={slug}
          onChange={(e) => {
            setSlug(e.target.value);
          }}
          className="rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink outline-none focus:border-indigo-400"
          aria-label="Select state or union territory"
        >
          {INDIA_STATES.map((s) => (
            <option key={s.slug} value={s.slug}>
              {s.name} ({fmtInt(s.count)})
            </option>
          ))}
        </select>

        <div className="relative min-w-[220px] flex-1 sm:max-w-sm">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint">
            <IconSearch width={14} height={14} />
          </span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search hospitals by name…"
            className="w-full rounded-lg border border-line bg-surface py-2 pl-8 pr-3 text-sm text-ink outline-none focus:border-indigo-400"
            aria-label="Search hospitals by name"
          />
        </div>

        {data && !loading && (
          <p className="muted text-xs">
            {query
              ? `${fmtInt(filteredCount)} of ${fmtInt(data.count)} shown`
              : `${fmtInt(data.count)} hospitals (${fmtInt(namedCount)} named)`}
          </p>
        )}
      </div>

      <SectionCard title={`${data?.state ?? "…"} · hospital map`}>
        {loading && <LoadingState label="Loading state data…" rows={4} />}
        {error && !loading && <ErrorState message={error} />}
        {!loading && !error && (
          <div className="relative z-0 h-[420px] overflow-hidden rounded-xl border border-line sm:h-[520px]">
            <MapContainer
              center={INDIA_CENTER}
              zoom={5}
              minZoom={4}
              maxZoom={18}
              scrollWheelZoom
              preferCanvas
              className="h-full w-full"
            >
              <TileLayer attribution={TILE.attribution} url={TILE.url} />
              <FrameState data={data} />
              {data && <StateMarkers data={data} query={query} />}
            </MapContainer>
          </div>
        )}
      </SectionCard>

      <SectionCard title="Data source & license">
        <div className="space-y-2 text-xs leading-relaxed text-ink-soft">
          <p>
            {INDIA_DATA_ATTRIBUTION} ·{" "}
            <a
              href={INDIA_DATA_COPYRIGHT_URL}
              target="_blank"
              rel="noreferrer"
              className="text-indigo-500 underline underline-offset-2 dark:text-indigo-300"
            >
              openstreetmap.org/copyright
            </a>{" "}
            · licensed under{" "}
            <a
              href={INDIA_DATA_LICENSE_URL}
              target="_blank"
              rel="noreferrer"
              className="text-indigo-500 underline underline-offset-2 dark:text-indigo-300"
            >
              {INDIA_DATA_LICENSE}
            </a>
          </p>
          <p>
            Extract: Geofabrik India, {INDIA_DATA_EXTRACT_DATE}. {INDIA_DATA_NOTE}
          </p>
          <p>
            The ML risk scores and patient analytics elsewhere on this site are a separate
            synthetic demonstration covering Delhi only — they do not use or describe the
            hospitals shown on this page.
          </p>
        </div>
      </SectionCard>
    </div>
  );
}
