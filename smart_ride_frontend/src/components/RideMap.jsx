import { useEffect, useRef, useState } from "react";
import { CHENNAI_CENTER } from "../utils/places";

// Global script loading promise to avoid duplicate injections
let googleMapsPromise = null;

function loadGoogleMaps(apiKey) {
  if (googleMapsPromise) return googleMapsPromise;

  googleMapsPromise = new Promise((resolve, reject) => {
    if (window.google && window.google.maps) {
      resolve(window.google.maps);
      return;
    }

    const script = document.createElement("script");
    const key = apiKey || "";
    script.src = `https://maps.googleapis.com/maps/api/js?key=${key}&libraries=places`;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      if (window.google && window.google.maps) {
        resolve(window.google.maps);
      } else {
        reject(new Error("Google Maps script loaded but google.maps namespace is missing"));
      }
    };
    script.onerror = () => {
      googleMapsPromise = null; // reset to allow retry
      reject(new Error("Failed to load Google Maps script"));
    };
    document.head.appendChild(script);
  });

  return googleMapsPromise;
}

// Custom HTML Marker implementation using OverlayView
let HTMLMarker = null;

function getHTMLMarkerClass() {
  if (HTMLMarker) return HTMLMarker;

  HTMLMarker = class extends window.google.maps.OverlayView {
    constructor(latlng, map, html, anchorX = 18, anchorY = 18) {
      super();
      this.latlng = latlng;
      this.html = html;
      this.anchorX = anchorX;
      this.anchorY = anchorY;
      this.div = null;
      this.setMap(map);
    }

    onAdd() {
      this.div = document.createElement("div");
      this.div.style.position = "absolute";
      this.div.innerHTML = this.html;
      const panes = this.getPanes();
      panes.overlayImage.appendChild(this.div);
    }

    draw() {
      if (!this.div) return;
      const overlayProjection = this.getProjection();
      const position = overlayProjection.fromLatLngToDivPixel(this.latlng);
      if (position) {
        this.div.style.left = `${position.x - this.anchorX}px`;
        this.div.style.top = `${position.y - this.anchorY}px`;
      }
    }

    onRemove() {
      if (this.div) {
        if (this.div.parentNode) {
          this.div.parentNode.removeChild(this.div);
        }
        this.div = null;
      }
    }

    setLatLng(latlng) {
      this.latlng = latlng;
      this.draw();
    }
  };

  return HTMLMarker;
}

// Linear interpolation to animate along route
function pointAlongRoute(coords, fraction) {
  if (!coords?.length) return null;
  if (coords.length === 1) return coords[0];

  const idx = Math.min(
    Math.floor(fraction * (coords.length - 1)),
    coords.length - 2
  );
  const t = fraction * (coords.length - 1) - idx;
  const p1 = coords[idx];
  const p2 = coords[idx + 1];
  return {
    lat: p1.lat + (p2.lat - p1.lat) * t,
    lng: p1.lng + (p2.lng - p1.lng) * t,
  };
}

export default function RideMap({
  pickup,
  drop,
  currentLocation,
  driverEmoji,
  animateDriver = false,
  className = "",
  height = "100%",
  onRouteCalculated,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const layersRef = useRef({
    pickupMarker: null,
    dropMarker: null,
    currentLocationMarker: null,
    driverMarker: null,
    directionsRenderer: null,
  });
  const animRef = useRef(null);
  const [mapsLoaded, setMapsLoaded] = useState(false);

  // Load Google Maps API script
  useEffect(() => {
    const key = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "";
    loadGoogleMaps(key)
      .then(() => {
        setMapsLoaded(true);
      })
      .catch((err) => {
        console.error("Google Maps failed to load", err);
      });
  }, []);

  // Initialize Map
  useEffect(() => {
    if (!mapsLoaded || !containerRef.current || mapRef.current) return;

    const map = new window.google.maps.Map(containerRef.current, {
      center: { lat: CHENNAI_CENTER.lat, lng: CHENNAI_CENTER.lng },
      zoom: 12,
      disableDefaultUI: false,
      zoomControl: true,
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: false,
    });

    mapRef.current = map;

    return () => {
      mapRef.current = null;
    };
  }, [mapsLoaded]);

  // Update Markers & Route
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Helper to clear existing markers/lines
    const clearLayers = () => {
      if (animRef.current) {
        cancelAnimationFrame(animRef.current);
        animRef.current = null;
      }
      const layers = layersRef.current;
      if (layers.pickupMarker) {
        layers.pickupMarker.setMap(null);
        layers.pickupMarker = null;
      }
      if (layers.dropMarker) {
        layers.dropMarker.setMap(null);
        layers.dropMarker = null;
      }
      if (layers.currentLocationMarker) {
        layers.currentLocationMarker.setMap(null);
        layers.currentLocationMarker = null;
      }
      if (layers.driverMarker) {
        layers.driverMarker.setMap(null);
        layers.driverMarker = null;
      }
      if (layers.directionsRenderer) {
        layers.directionsRenderer.setMap(null);
        layers.directionsRenderer = null;
      }
    };

    const updateMap = async () => {
      clearLayers();

      const HTMLMarkerClass = getHTMLMarkerClass();
      const bounds = new window.google.maps.LatLngBounds();

      // Render Current Location Marker
      if (currentLocation && currentLocation.lat && currentLocation.lng) {
        const currentLocLatLng = new window.google.maps.LatLng(
          currentLocation.lat,
          currentLocation.lng
        );
        layersRef.current.currentLocationMarker = new HTMLMarkerClass(
          currentLocLatLng,
          map,
          '<div class="marker-dot current-location"></div>',
          9,
          9
        );
        bounds.extend(currentLocLatLng);
      }

      // Render Pickup Marker (drawn individually only if not rendering route directions)
      let pickupLatLng = null;
      if (pickup && pickup.lat && pickup.lng) {
        pickupLatLng = new window.google.maps.LatLng(pickup.lat, pickup.lng);
        bounds.extend(pickupLatLng);
      }

      // Render Drop Marker (drawn individually only if not rendering route directions)
      let dropLatLng = null;
      if (drop && drop.lat && drop.lng) {
        dropLatLng = new window.google.maps.LatLng(drop.lat, drop.lng);
        bounds.extend(dropLatLng);
      }

      if (pickupLatLng && dropLatLng) {
        // Draw both markers as custom elements
        layersRef.current.pickupMarker = new HTMLMarkerClass(
          pickupLatLng,
          map,
          '<div class="marker-dot pickup"></div>',
          10,
          10
        );
        layersRef.current.dropMarker = new HTMLMarkerClass(
          dropLatLng,
          map,
          '<div class="marker-dot drop"></div>',
          10,
          10
        );

        // Fetch route using Google Maps Directions Service
        const directionsService = new window.google.maps.DirectionsService();
        const directionsRenderer = new window.google.maps.DirectionsRenderer({
          map: map,
          suppressMarkers: true,
          polylineOptions: {
            strokeColor: "#00b14f",
            strokeOpacity: 0.85,
            strokeWeight: 5,
          },
        });
        layersRef.current.directionsRenderer = directionsRenderer;

        directionsService.route(
          {
            origin: pickupLatLng,
            destination: dropLatLng,
            travelMode: window.google.maps.TravelMode.DRIVING,
          },
          (result, status) => {
            if (status === window.google.maps.DirectionsStatus.OK) {
              directionsRenderer.setDirections(result);

              const leg = result.routes[0].legs[0];
              const distanceKm = leg.distance.value / 1000;
              const durationMinutes = Math.round(leg.duration.value / 60);

              // Update parent of computed road distance and travel duration
              if (onRouteCalculated) {
                onRouteCalculated({
                  distanceKm,
                  distanceText: leg.distance.text,
                  durationMinutes,
                  durationText: leg.duration.text,
                });
              }

              // Handle driver animation if emoji is set
              if (driverEmoji) {
                const path = result.routes[0].overview_path;
                const pathCoords = path.map((p) => ({ lat: p.lat(), lng: p.lng() }));

                const driverMarker = new HTMLMarkerClass(
                  new window.google.maps.LatLng(pathCoords[0].lat, pathCoords[0].lng),
                  map,
                  `<div class="driver-marker">${driverEmoji}</div>`,
                  18,
                  18
                );
                layersRef.current.driverMarker = driverMarker;

                if (animateDriver) {
                  let start = null;
                  const duration = 4000; // 4s animation loop
                  const animate = (ts) => {
                    if (!start) start = ts;
                    const progress = ((ts - start) % duration) / duration;
                    // Animate between 15% and 70% of the path to look like driver heading to user
                    const pos = pointAlongRoute(pathCoords, 0.15 + progress * 0.55);
                    if (pos) {
                      driverMarker.setLatLng(
                        new window.google.maps.LatLng(pos.lat, pos.lng)
                      );
                    }
                    animRef.current = requestAnimationFrame(animate);
                  };
                  animRef.current = requestAnimationFrame(animate);
                } else {
                  const mid = pointAlongRoute(pathCoords, 0.35);
                  if (mid) {
                    driverMarker.setLatLng(new window.google.maps.LatLng(mid.lat, mid.lng));
                  }
                }
              }
            } else {
              console.error("Google Maps Directions request failed:", status);
            }
          }
        );
      } else {
        // Individual markers
        if (pickupLatLng) {
          layersRef.current.pickupMarker = new HTMLMarkerClass(
            pickupLatLng,
            map,
            '<div class="marker-dot pickup"></div>',
            10,
            10
          );
        }
        if (dropLatLng) {
          layersRef.current.dropMarker = new HTMLMarkerClass(
            dropLatLng,
            map,
            '<div class="marker-dot drop"></div>',
            10,
            10
          );
        }

        // Adjust view bounds to center either pickup, drop, or current location
        if (!bounds.isEmpty()) {
          map.fitBounds(bounds);
          // Set a pleasant zoom if it fits too tight
          const listener = google.maps.event.addListener(map, "bounds_changed", () => {
            if (map.getZoom() > 14) map.setZoom(14);
            google.maps.event.removeListener(listener);
          });
        } else {
          // Default to Chennai center
          map.setCenter(new window.google.maps.LatLng(CHENNAI_CENTER.lat, CHENNAI_CENTER.lng));
          map.setZoom(12);
        }
      }
    };

    updateMap();

    return () => {
      clearLayers();
    };
  }, [pickup, drop, currentLocation, driverEmoji, animateDriver]);

  // Keep map layout responsive on resize or height change
  useEffect(() => {
    if (mapRef.current) {
      window.google?.maps?.event?.trigger(mapRef.current, "resize");
    }
  }, [height]);

  return (
    <div
      ref={containerRef}
      className={`ride-map ${className}`}
      style={{ height }}
    />
  );
}
