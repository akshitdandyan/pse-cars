"use client";

import { useEffect, useRef } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import Link from "next/link";

export default function Map() {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const carMarker = useRef<mapboxgl.Marker | null>(null);
  const animationFrame = useRef<number | null>(null);
  const currentRoute = useRef<[number, number][]>([]);
  const currentIndex = useRef(0);
  const isAnimating = useRef(false);
  const progress = useRef(0); // Progress between current and next point (0-1)

  // Random locations in Berlin for route generation
  const berlinLocations: [number, number][] = [
    [13.404954, 52.520008], // Alexanderplatz
    [13.3777, 52.5163], // Brandenburg Gate
    [13.405, 52.5074], // Potsdamer Platz
    [13.3889, 52.517], // Reichstag
    [13.4105, 52.5244], // Hauptbahnhof
    [13.4244, 52.5079], // Checkpoint Charlie
    [13.3656, 52.5074], // Charlottenburg
    [13.4542, 52.52], // Prenzlauer Berg
  ];

  useEffect(() => {
    if (!mapContainer.current) return;

    const mapboxToken = process.env.NEXT_PUBLIC_MAPBOX_KEY;
    if (!mapboxToken) {
      console.error(
        "Mapbox token not found. Please set NEXT_PUBLIC_MAPBOX_KEY"
      );
      return;
    }

    mapboxgl.accessToken = mapboxToken;

    // Initialize map
    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: "mapbox://styles/mapbox/streets-v12",
      center: [13.404954, 52.520008], // Berlin
      zoom: 13,
      pitch: 45,
      bearing: 0,
    });

    map.current.on("load", () => {
      initializeCar();
      startDriving();
    });

    return () => {
      if (animationFrame.current) {
        cancelAnimationFrame(animationFrame.current);
      }
      if (map.current) {
        map.current.remove();
      }
    };
  }, []);

  const initializeCar = () => {
    if (!map.current) return;

    // Create car marker element
    const el = document.createElement("div");
    el.className = "car-marker";
    el.style.width = "60px";
    el.style.height = "60px";
    el.style.backgroundImage = "url('/media/variants/sedan-white-tyre1.png')";
    el.style.backgroundSize = "contain";
    el.style.backgroundRepeat = "no-repeat";
    el.style.backgroundPosition = "center";
    el.style.cursor = "pointer";
    el.style.filter = "drop-shadow(0 4px 8px rgba(0,0,0,0.3))";
    el.style.transition = "transform 0.1s ease-out";

    // Create marker at starting position
    carMarker.current = new mapboxgl.Marker({
      element: el,
      anchor: "center",
    })
      .setLngLat([13.404954, 52.520008])
      .addTo(map.current);
  };

  const getRandomRoute = async (): Promise<[number, number][]> => {
    if (!map.current) return [];

    // Pick two random locations
    const startIndex = Math.floor(Math.random() * berlinLocations.length);
    let endIndex = Math.floor(Math.random() * berlinLocations.length);
    while (endIndex === startIndex) {
      endIndex = Math.floor(Math.random() * berlinLocations.length);
    }

    const start = berlinLocations[startIndex];
    const end = berlinLocations[endIndex];

    try {
      const response = await fetch(
        `https://api.mapbox.com/directions/v5/mapbox/driving/${start[0]},${start[1]};${end[0]},${end[1]}?geometries=geojson&access_token=${mapboxgl.accessToken}`
      );

      const data = await response.json();
      if (data.routes && data.routes[0]) {
        const coordinates = data.routes[0].geometry.coordinates as [
          number,
          number
        ][];
        return coordinates;
      }
    } catch (error) {
      console.error("Error fetching route:", error);
    }

    return [];
  };

  const calculateBearing = (
    start: [number, number],
    end: [number, number]
  ): number => {
    const startLat = (start[1] * Math.PI) / 180;
    const startLng = (start[0] * Math.PI) / 180;
    const endLat = (end[1] * Math.PI) / 180;
    const endLng = (end[0] * Math.PI) / 180;

    const dLng = endLng - startLng;
    const y = Math.sin(dLng) * Math.cos(endLat);
    const x =
      Math.cos(startLat) * Math.sin(endLat) -
      Math.sin(startLat) * Math.cos(endLat) * Math.cos(dLng);

    const bearing = (Math.atan2(y, x) * 180) / Math.PI;
    return (bearing + 360) % 360;
  };

  // Interpolate between two coordinates
  const interpolate = (
    start: [number, number],
    end: [number, number],
    t: number
  ): [number, number] => {
    return [
      start[0] + (end[0] - start[0]) * t,
      start[1] + (end[1] - start[1]) * t,
    ];
  };

  // Easing function for smooth acceleration/deceleration
  const easeInOutCubic = (t: number): number => {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  };

  const animateCar = async () => {
    if (!map.current || !carMarker.current || isAnimating.current) return;

    isAnimating.current = true;
    currentRoute.current = await getRandomRoute();

    if (currentRoute.current.length === 0) {
      isAnimating.current = false;
      setTimeout(startDriving, 2000);
      return;
    }

    currentIndex.current = 0;
    progress.current = 0;
    const segmentDuration = 200; // milliseconds per segment (slower = smoother)
    const totalPoints = currentRoute.current.length;
    let lastTime = performance.now();

    const animate = (currentTime: number) => {
      if (!map.current || !carMarker.current) return;

      const deltaTime = currentTime - lastTime;
      lastTime = currentTime;

      if (currentIndex.current >= totalPoints - 1) {
        isAnimating.current = false;
        if (animationFrame.current) {
          cancelAnimationFrame(animationFrame.current);
        }
        // Get new route after a short pause
        setTimeout(startDriving, 2000);
        return;
      }

      const currentPoint = currentRoute.current[currentIndex.current];
      const nextPoint = currentRoute.current[currentIndex.current + 1];

      // Update progress (0 to 1)
      progress.current += deltaTime / segmentDuration;

      if (progress.current >= 1) {
        // Move to next segment
        progress.current = 0;
        currentIndex.current++;

        if (currentIndex.current >= totalPoints - 1) {
          isAnimating.current = false;
          if (animationFrame.current) {
            cancelAnimationFrame(animationFrame.current);
          }
          setTimeout(startDriving, 2000);
          return;
        }
      }

      // Interpolate position between current and next point
      const easedProgress = easeInOutCubic(Math.min(progress.current, 1));
      const interpolatedPoint = interpolate(
        currentPoint,
        nextPoint,
        easedProgress
      );

      // Calculate bearing for rotation
      const bearing = calculateBearing(currentPoint, nextPoint);

      // Update car position smoothly
      carMarker.current.setLngLat(interpolatedPoint);

      // Rotate car based on bearing with smooth transition
      if (carMarker.current.getElement()) {
        const el = carMarker.current.getElement();
        if (el) {
          el.style.transition = "transform 0.1s ease-out";
          el.style.transform = `rotate(${bearing}deg)`;
        }
      }

      // Smoothly center map on car (less frequent updates for smoother movement)
      if (Math.floor(progress.current * 10) % 3 === 0) {
        map.current.easeTo({
          center: interpolatedPoint,
          duration: 100,
          easing: (t) => t,
        });
      }

      animationFrame.current = requestAnimationFrame(animate);
    };

    animationFrame.current = requestAnimationFrame(animate);
  };

  const startDriving = () => {
    if (!isAnimating.current) {
      animateCar();
    }
  };

  return (
    <div className="relative w-full h-screen">
      {/* Navigation */}
      <nav className="absolute top-0 left-0 right-0 z-10 bg-white/90 backdrop-blur-md border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link href="/" className="text-2xl font-bold text-slate-900">
                PSE <span className="text-blue-600">Cars</span>
              </Link>
            </div>
            <div className="hidden md:flex space-x-8">
              <Link
                href="/"
                className="text-slate-600 hover:text-blue-600 transition-colors"
              >
                Home
              </Link>
              <Link
                href="/cars"
                className="text-slate-600 hover:text-blue-600 transition-colors"
              >
                Cars Overview
              </Link>
              <Link
                href="/configurator"
                className="text-slate-600 hover:text-blue-600 transition-colors"
              >
                Configurator
              </Link>
              <Link
                href="/map"
                className="text-slate-900 font-semibold hover:text-blue-600 transition-colors"
              >
                Map
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Map Container */}
      <div ref={mapContainer} className="w-full h-full" />

      {/* Info Overlay */}
      <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-md rounded-lg p-4 shadow-lg border border-slate-200 z-10">
        <h3 className="text-lg font-bold text-slate-900 mb-2">
          Live Car Tracking
        </h3>
        <p className="text-sm text-slate-600">
          Watch our super car drive through the streets of Berlin
        </p>
      </div>
    </div>
  );
}
