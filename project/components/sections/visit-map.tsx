"use client";

import { useEffect, useState, useRef } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import { MapPin, Clock, Phone, Navigation, Search } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

type Location = {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  phone: string | null;
  email: string | null;
  hours: Record<string, string> | null;
  latitude: number | null;
  longitude: number | null;
  isPrimary: boolean;
};

// Fix default marker icon for Leaflet in webpack
delete (L.Icon.Default.prototype as { _getIconUrl?: () => string })._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

export function VisitMap() {
  const [locations, setLocations] = useState<Location[]>([]);
  const [filtered, setFiltered] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    async function fetchLocations() {
      try {
        const res = await fetch("/api/locations");
        const data = await res.json();
        const locs = (data.data ?? []).filter(
          (l: Location) => l.latitude != null && l.longitude != null
        );
        setLocations(locs);
        setFiltered(locs);
        if (locs.length > 0) setSelectedId(locs[0].id);
      } catch {
        // Handle silently
      } finally {
        setLoading(false);
      }
    }
    fetchLocations();
  }, []);

  useEffect(() => {
    if (!search) {
      setFiltered(locations);
      return;
    }
    const q = search.toLowerCase();
    setFiltered(
      locations.filter(
        (l) =>
          l.city.toLowerCase().includes(q) ||
          l.name.toLowerCase().includes(q) ||
          l.address.toLowerCase().includes(q)
      )
    );
  }, [search, locations]);

  const flyToLocation = (loc: Location) => {
    setSelectedId(loc.id);
    if (mapRef.current && loc.latitude && loc.longitude) {
      mapRef.current.flyTo([loc.latitude, loc.longitude], 15, { duration: 1.2 });
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-secondary border-t-transparent" />
      </div>
    );
  }

  if (locations.length === 0) {
    return (
      <div className="rounded-lg border border-border bg-card p-12 text-center">
        <MapPin className="mx-auto mb-3 h-8 w-8 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">No locations with coordinates available yet.</p>
      </div>
    );
  }

  const center: [number, number] = [
    locations[0].latitude!,
    locations[0].longitude!,
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_2fr]">
      {/* Location list */}
      <div className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by city or name..."
            className="h-10 w-full rounded-md border border-border bg-background pl-10 pr-3 text-sm focus:border-secondary focus:outline-none"
          />
        </div>

        <div className="max-h-[400px] space-y-3 overflow-y-auto">
          <AnimatePresence>
            {filtered.map((loc) => (
              <motion.div
                key={loc.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                onClick={() => flyToLocation(loc)}
                className={
                  "cursor-pointer rounded-lg border p-4 transition-all " +
                  (selectedId === loc.id
                    ? "border-secondary bg-secondary/5 shadow-glow-sm"
                    : "border-border bg-card hover:border-secondary/40")
                }
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-display text-sm font-semibold text-primary">{loc.name}</h3>
                    {loc.isPrimary && (
                      <span className="mt-1 inline-flex rounded-full bg-secondary/20 px-2 py-0.5 text-[10px] font-medium text-secondary">
                        Primary
                      </span>
                    )}
                  </div>
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  {loc.address}, {loc.city}, {loc.state} {loc.zipCode}
                </p>
                {loc.phone && (
                  <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                    <Phone className="h-3 w-3" /> {loc.phone}
                  </p>
                )}
                {loc.hours && (
                  <div className="mt-2 space-y-0.5">
                    {Object.entries(loc.hours).map(([day, hrs]) => (
                      <p key={day} className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" /> {day}: {hrs}
                      </p>
                    ))}
                  </div>
                )}
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
                    `${loc.address}, ${loc.city}, ${loc.state} ${loc.zipCode}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-secondary hover:underline"
                >
                  <Navigation className="h-3 w-3" /> Get Directions
                </a>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Map */}
      <div className="overflow-hidden rounded-lg border border-border shadow-premium">
        <MapContainer
          center={center}
          zoom={13}
          style={{ height: "500px", width: "100%" }}
          ref={(m) => { mapRef.current = m; }}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          />
          {filtered.map((loc) =>
            loc.latitude && loc.longitude ? (
              <Marker
                key={loc.id}
                position={[loc.latitude, loc.longitude]}
                eventHandlers={{
                  click: () => setSelectedId(loc.id),
                }}
              >
                <Popup>
                  <div className="min-w-[200px]">
                    <h3 className="font-semibold text-primary">{loc.name}</h3>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {loc.address}, {loc.city}, {loc.state} {loc.zipCode}
                    </p>
                    {loc.phone && <p className="mt-1 text-xs">{loc.phone}</p>}
                    {loc.hours && (
                      <div className="mt-2 space-y-0.5">
                        {Object.entries(loc.hours).map(([day, hrs]) => (
                          <p key={day} className="text-xs">
                            <span className="font-medium">{day}:</span> {hrs}
                          </p>
                        ))}
                      </div>
                    )}
                    <a
                      href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
                        `${loc.address}, ${loc.city}, ${loc.state} ${loc.zipCode}`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline"
                    >
                      <Navigation className="h-3 w-3" /> Get Directions
                    </a>
                  </div>
                </Popup>
              </Marker>
            ) : null
          )}
        </MapContainer>
      </div>
    </div>
  );
}
