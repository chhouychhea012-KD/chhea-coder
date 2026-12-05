"use client";

import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import type { Feature, MultiPolygon } from "geojson";
import { Expand, LocateFixed, Map, Minus, Plus, RotateCcw } from "lucide-react";
import type { Language } from "@/components/language-provider";
import { ui } from "@/data/portfolio";
import { CONTACT_LOCATION } from "@/lib/contact-location";
import boundaryData from "@/data/cambodia-boundary.json";
import "leaflet/dist/leaflet.css";
import styles from "./contact-location.module.css";

// Natural Earth 1:50m, public domain. See src/data/MAP_SOURCES.md.
const boundary = boundaryData as Feature<MultiPolygon>;
const position: L.LatLngTuple = [CONTACT_LOCATION.latitude, CONTACT_LOCATION.longitude];

export default function CambodiaMap({ language }: { language: Language }) {
  const container = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const controls = useRef<{ map: L.Map; country: () => void; place: () => void; tiles: L.TileLayer } | null>(null);
  const [zoom, setZoom] = useState(6);
  const [tileError, setTileError] = useState(false);
  const [mapError, setMapError] = useState(false);
  const [fullscreenError, setFullscreenError] = useState(false);
  const [detail, setDetail] = useState(false);

  useEffect(() => {
    if (!container.current) return;
    let map: L.Map | undefined;
    let observer: ResizeObserver | undefined;
    try {
      map = L.map(container.current, { zoomControl: false, scrollWheelZoom: false, minZoom: 5, maxZoom: 18, zoomSnap: 0.5, maxBounds: [[7, 98], [18, 111]], maxBoundsViscosity: 0.8 });
      const instance = map;
      // Establish the viewport before adding vector layers and zoom listeners.
      instance.setView([12.6, 104.9], 6);
      const tiles = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a>',
        maxZoom: 19,
      }).addTo(instance);
      tiles.on("tileerror", () => setTileError(true));
      const countryLayer = L.geoJSON(boundary, { interactive: false, style: { color: "#4569cd", weight: 2, fillColor: "#6d8bea", fillOpacity: 0.05 } }).addTo(instance);
      const countryRings = boundary.geometry.coordinates.map(polygon => polygon[0].map(([lng, lat]) => [lat, lng] as L.LatLngTuple));
      const mask = L.polygon([
        [[-85, -180], [-85, 180], [85, 180], [85, -180]],
        ...countryRings,
      ], { interactive: false, stroke: false, fillColor: "#edf1f8", fillOpacity: 0.65, fillRule: "evenodd" }).addTo(instance);
      countryLayer.bringToFront();
      const marker = L.marker(position, {
        icon: L.divIcon({ className: styles.pin, html: "<span>PNC</span>", iconSize: [48, 48], iconAnchor: [24, 43], popupAnchor: [0, -40] }),
        title: ui(language, "PNC — zoom to campus", "PNC — ពង្រីកទៅទីតាំងសាលា"),
        alt: ui(language, "PNC location", "ទីតាំង PNC"),
        keyboard: true,
      }).addTo(instance);
      const popup = document.createElement("div");
      popup.className = styles.popupContent;
      const title = document.createElement("strong");
      title.textContent = CONTACT_LOCATION.name;
      const address = document.createElement("p");
      address.textContent = ui(language, "Phnom Penh, Cambodia", "ភ្នំពេញ ប្រទេសកម្ពុជា");
      const link = document.createElement("a");
      link.href = CONTACT_LOCATION.directionsUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = ui(language, "Get directions ↗", "មើលផ្លូវទៅកាន់ទីតាំង ↗");
      popup.append(title, address, link);
      marker.bindPopup(popup, { maxWidth: 250, minWidth: 180, autoPanPaddingTopLeft: [16, 90], autoPanPaddingBottomRight: [16, 35] });
      const country = () => {
        marker.closePopup();
        instance.fitBounds(countryLayer.getBounds(), { padding: [25, 35], animate: false });
      };
      const place = () => {
        instance.setView(position, 16, { animate: false });
        marker.openPopup();
      };
      marker.on("click", place);
      const updateZoom = () => {
        const value = instance.getZoom();
        setZoom(value);
        setDetail(value >= 10);
        if (value >= 10) {
          if (instance.hasLayer(mask)) instance.removeLayer(mask);
          if (instance.hasLayer(countryLayer)) instance.removeLayer(countryLayer);
        } else {
          if (!instance.hasLayer(mask)) mask.addTo(instance);
          if (!instance.hasLayer(countryLayer)) countryLayer.addTo(instance);
          countryLayer.bringToFront();
        }
      };
      instance.on("zoomend", updateZoom);
      controls.current = { map: instance, country, place, tiles };
      country();
      observer = new ResizeObserver(() => {
        if (container.current?.clientWidth && container.current?.clientHeight) instance.invalidateSize({ pan: false });
      });
      observer.observe(container.current);
    } catch (error) {
      console.error("Unable to initialize the location map", error);
      // Report a failure to initialize the external map, rather than deriving React state.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setMapError(true);
    }
    return () => { observer?.disconnect(); controls.current = null; map?.remove(); };
  }, [language]);

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement === viewport.current) await document.exitFullscreen();
      else await viewport.current?.requestFullscreen();
      setFullscreenError(false);
    } catch { setFullscreenError(true); }
  }

  return (
    <div className={styles.viewport} ref={viewport}>
      <div className={styles.mapToolbar}>
        <button type="button" onClick={() => controls.current?.country()}><Map size={15} aria-hidden="true" />{ui(language, "Cambodia", "កម្ពុជា")}</button>
        <button type="button" onClick={() => controls.current?.place()}><LocateFixed size={15} aria-hidden="true" />{ui(language, "PNC", "PNC")}</button>
        <button type="button" onClick={toggleFullscreen} aria-label={ui(language, "Toggle fullscreen map", "ប្ដូរផែនទីពេញអេក្រង់")}><Expand size={16} aria-hidden="true" /></button>
      </div>
      <div ref={container} className={styles.mapCanvas} role="region" aria-label={ui(language, "Interactive Cambodia map with PNC location. Use arrow keys to pan and plus or minus to zoom.", "ផែនទីកម្ពុជាអន្តរកម្មដែលបង្ហាញទីតាំង PNC។ ប្រើគ្រាប់ចុចព្រួញដើម្បីផ្លាស់ទី និងបូកឬដកដើម្បីពង្រីកឬបង្រួម។")} />
      <div className={styles.zoomControls}>
        <button type="button" disabled={zoom >= 18} onClick={() => controls.current?.map.zoomIn()} aria-label={ui(language, "Zoom in", "ពង្រីក")}><Plus size={18} aria-hidden="true" /></button>
        <button type="button" disabled={zoom <= 5} onClick={() => controls.current?.map.zoomOut()} aria-label={ui(language, "Zoom out", "បង្រួម")}><Minus size={18} aria-hidden="true" /></button>
      </div>
      <span className={styles.mapHint}>{detail ? ui(language, "PNC · Phnom Penh", "PNC · ភ្នំពេញ") : ui(language, "Select the PNC pin to explore", "ជ្រើសរើសសញ្ញា PNC ដើម្បីមើលទីតាំង")}</span>
      {(tileError || mapError || fullscreenError) && <div className={styles.mapError} role="status">
        <span>{mapError ? ui(language, "Map unavailable. Use the Google Maps link for this location.", "មិនអាចបង្ហាញផែនទីបាន។ សូមប្រើតំណ Google Maps។") : fullscreenError ? ui(language, "Fullscreen is unavailable in this browser.", "កម្មវិធីរុករកនេះមិនគាំទ្រផែនទីពេញអេក្រង់ទេ។") : ui(language, "Some map tiles could not load. Directions are still available.", "មិនអាចផ្ទុករូបផែនទីខ្លះបាន។ អ្នកនៅតែអាចមើលផ្លូវទៅកាន់ទីតាំងបាន។")}</span>
        {tileError && !mapError && <button type="button" onClick={() => { setTileError(false); controls.current?.tiles.redraw(); }}><RotateCcw size={14} aria-hidden="true" />{ui(language, "Retry", "ព្យាយាមម្ដងទៀត")}</button>}
      </div>}
    </div>
  );
}
