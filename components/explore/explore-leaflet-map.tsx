"use client";

import { useMemo, useState } from "react";
import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";
import { divIcon, latLngBounds } from "leaflet";
import type { Destination } from "@/types/destination";
import type {
  ExploreLanguage,
  ExploreTranslation,
} from "./explore-translations";

type Props = {
  destinations: Destination[];
  language: ExploreLanguage;
  translations: ExploreTranslation;
  onSelect: (destination: Destination) => void;
};

type MapPoint = {
  destination: Destination;
  index: number;
  lat: number;
  lng: number;
};

function createNumberIcon(number: number, count: number) {
  return divIcon({
    className: "safarnama-map-marker",
    html: `
      <div style="
        width: ${count > 1 ? 46 : 38}px;
        height: ${count > 1 ? 46 : 38}px;
        display: flex;
        align-items: center;
        justify-content: center;
        border: 3px solid white;
        border-radius: 50%;
        background: #04439A;
        color: white;
        font-size: ${count > 1 ? 14 : 13}px;
        font-weight: 800;
        box-shadow: 0 3px 12px rgba(0,35,88,.35);
        cursor: pointer;
      ">
        ${count > 1 ? count : number}
      </div>
    `,
    iconSize: [count > 1 ? 46 : 38, count > 1 ? 46 : 38],
    iconAnchor: [count > 1 ? 23 : 19, count > 1 ? 23 : 19],
  });
}

function MapMarkers({
  destinations,
  language,
  onSelect,
}: {
  destinations: Destination[];
  language: ExploreLanguage;
  onSelect: (destination: Destination) => void;
}) {
  const map = useMap();
  const [zoom, setZoom] = useState(map.getZoom());

  useMapEvents({
    zoomend: () => setZoom(map.getZoom()),
    moveend: () => setZoom(map.getZoom()),
  });

  const points = useMemo<MapPoint[]>(
    () =>
      destinations.map((destination, index) => ({
        destination,
        index: index + 1,
        lat: destination.coordinates.lat,
        lng: destination.coordinates.lng,
      })),
    [destinations],
  );

  const clusters = useMemo(() => {
    const groups: MapPoint[][] = [];
    const threshold = 48;

    points.forEach((point) => {
      const pixel = map.latLngToContainerPoint([point.lat, point.lng]);

      const existingGroup = groups.find((group) => {
        const center = group.reduce(
          (total, item) => {
            const position = map.latLngToContainerPoint([
              item.lat,
              item.lng,
            ]);
            return {
              x: total.x + position.x / group.length,
              y: total.y + position.y / group.length,
            };
          },
          { x: 0, y: 0 },
        );

        return Math.hypot(pixel.x - center.x, pixel.y - center.y) < threshold;
      });

      if (existingGroup) {
        existingGroup.push(point);
      } else {
        groups.push([point]);
      }
    });

    return groups.map((group) => ({
      items: group,
      lat:
        group.reduce((sum, item) => sum + item.lat, 0) / group.length,
      lng:
        group.reduce((sum, item) => sum + item.lng, 0) / group.length,
    }));
  }, [points, map, zoom]);

  return (
    <>
      {clusters.map((cluster) => {
        const first = cluster.items[0];
        const count = cluster.items.length;

        return (
          <Marker
            key={cluster.items.map((item) => item.destination.id).join("-")}
            position={[cluster.lat, cluster.lng]}
            icon={createNumberIcon(first.index, count)}
            eventHandlers={{
              click: () => {
                if (count === 1) {
                  onSelect(first.destination);
                  return;
                }

                const bounds = latLngBounds(
                  cluster.items.map((item) => [
                    item.lat,
                    item.lng,
                  ] as [number, number]),
                );

                map.fitBounds(bounds, {
                  padding: [65, 65],
                  maxZoom: 8,
                });
              },
            }}
          >
            <Popup>
              <div className="min-w-36 space-y-2">
                {cluster.items.map((item) => (
                  <button
                    key={item.destination.id}
                    type="button"
                    onClick={() => onSelect(item.destination)}
                    className="block w-full rounded-lg px-2 py-1 text-left text-sm font-semibold text-[#04439A] hover:bg-blue-50"
                  >
                    <span className="mr-2 inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#04439A] text-[10px] text-white">
                      {item.index}
                    </span>
                    {item.destination.content[language].name}
                  </button>
                ))}
              </div>
            </Popup>
          </Marker>
        );
      })}
    </>
  );
}

export function ExploreLeafletMap({
  destinations,
  language,
  translations,
  onSelect,
}: Props) {
  const isRTL = language === "ur" || language === "ar";

  return (
    <section
      dir={isRTL ? "rtl" : "ltr"}
      aria-label={translations.mapView}
      className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"
    >
      <div className="relative z-0 h-[440px] w-full sm:h-[560px]">
        <MapContainer
          center={[25, 55]}
          zoom={2}
          minZoom={2}
          maxZoom={12}
          scrollWheelZoom
          worldCopyJump
          className="h-full w-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <MapMarkers
            destinations={destinations}
            language={language}
            onSelect={onSelect}
          />
        </MapContainer>
      </div>

      <div className="border-t border-slate-100 px-5 py-4">
        <p className="text-sm font-semibold text-slate-700">
          {translations.destinations}: {destinations.length}
        </p>
        <p className="mt-1 text-xs text-slate-400">
          {translations.mapHint}
        </p>
      </div>
    </section>
  );
}
