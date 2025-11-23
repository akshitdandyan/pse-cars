"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";

const carModels = [
  {
    id: "sedan",
    name: "Sedan",
    baseImage: "/media/variants/sedan-white-tyre1.png",
  },
  { id: "suv", name: "SUV", baseImage: "/media/variants/suv-white-tyre1.png" },
  {
    id: "jeep",
    name: "Jeep",
    baseImage: "/media/variants/jeep-white-tyre1.png",
  },
];

const colorOptions = [
  { id: "white", name: "White", value: "#FFFFFF", preview: "#FFFFFF" },
  { id: "black", name: "Black", value: "#000000", preview: "#1a1a1a" },
  { id: "blue", name: "Blue", value: "#2563eb", preview: "#2563eb" },
];

const tyreOptions = [
  { id: "tyre1", name: "Tyre Design 1", image: "/media/tyres/tyre1.png" },
  { id: "tyre2", name: "Tyre Design 2", image: "/media/tyres/tyre2.png" },
  { id: "tyre3", name: "Tyre Design 3", image: "/media/tyres/tyre3.png" },
];

export default function Configurator() {
  const [selectedModel, setSelectedModel] = useState("sedan");
  const [selectedColor, setSelectedColor] = useState("white");
  const [selectedTyre, setSelectedTyre] = useState("tyre1");
  const [imageError, setImageError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("");
  const [imageKey, setImageKey] = useState(0);
  const [imageLoaded, setImageLoaded] = useState(true);

  // Track previous values to detect what changed
  const prevModelRef = useRef(selectedModel);
  const prevColorRef = useRef(selectedColor);
  const prevTyreRef = useRef(selectedTyre);
  const isFirstRender = useRef(true);

  // Construct the variant image path
  const getVariantImage = () => {
    return `/media/variants/${selectedModel}-${selectedColor}-${selectedTyre}.png`;
  };

  // Fallback to base image if variant doesn't exist
  const getDisplayImage = () => {
    const selectedCar = carModels.find((car) => car.id === selectedModel);
    return selectedCar?.baseImage || "/media/sedan-white.png";
  };

  // Trigger loading animation only for color or tyre changes
  useEffect(() => {
    // Skip on first render
    if (isFirstRender.current) {
      isFirstRender.current = false;
      prevModelRef.current = selectedModel;
      prevColorRef.current = selectedColor;
      prevTyreRef.current = selectedTyre;
      return;
    }

    const modelChanged = prevModelRef.current !== selectedModel;
    const colorChanged = prevColorRef.current !== selectedColor;
    const tyreChanged = prevTyreRef.current !== selectedTyre;

    // Only show loading for color or tyre changes, not model changes
    if (colorChanged || tyreChanged) {
      setIsLoading(true);
      setImageLoaded(false);
      setImageError(false);

      // Set specific message based on what changed - prioritize tyre if both changed
      if (tyreChanged) {
        setLoadingMessage("Installing new tyre rims...");
      } else if (colorChanged) {
        setLoadingMessage("Applying premium paint...");
      }

      // Simulate loading time
      const loadingTimeout = setTimeout(() => {
        setIsLoading(false);
        setImageKey((prev) => prev + 1);
        setImageLoaded(true);
      }, 1000);

      // Update refs before timeout
      prevModelRef.current = selectedModel;
      prevColorRef.current = selectedColor;
      prevTyreRef.current = selectedTyre;

      return () => {
        clearTimeout(loadingTimeout);
      };
    } else if (modelChanged) {
      // Model change - no loading, just update image immediately
      setImageKey((prev) => prev + 1);
      setImageLoaded(true);
      prevModelRef.current = selectedModel;
      prevColorRef.current = selectedColor;
      prevTyreRef.current = selectedTyre;
    } else {
      // No change detected, just update refs
      prevModelRef.current = selectedModel;
      prevColorRef.current = selectedColor;
      prevTyreRef.current = selectedTyre;
    }
  }, [selectedModel, selectedColor, selectedTyre]);

  // Reset error state when selection changes
  const handleModelChange = (modelId: string) => {
    setSelectedModel(modelId);
  };

  const handleColorChange = (colorId: string) => {
    setSelectedColor(colorId);
  };

  const handleTyreChange = (tyreId: string) => {
    setSelectedTyre(tyreId);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-white/90 backdrop-blur-md border-b border-slate-200 shadow-sm">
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
                className="text-slate-900 font-semibold hover:text-blue-600 transition-colors"
              >
                Configurator
              </Link>
            </div>
            <div className="md:hidden">
              <button className="text-slate-900">
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="pt-32 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-5xl md:text-6xl font-bold text-slate-900 mb-4">
              Car Configurator
            </h1>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">
              Customize your dream car by selecting your preferred model, body
              color, and tyre design.
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-12">
            {/* Configuration Panel */}
            <div className="space-y-8">
              {/* Car Model Selection */}
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-4">
                  Select Car Model
                </h2>
                <div className="grid grid-cols-3 gap-4">
                  {carModels.map((model) => (
                    <button
                      key={model.id}
                      onClick={() => handleModelChange(model.id)}
                      disabled={isLoading}
                      className={`p-4 rounded-xl border-2 transition-all duration-300 transform ${
                        selectedModel === model.id
                          ? "border-slate-900 bg-slate-50 shadow-lg scale-105 ring-2 ring-slate-200"
                          : "border-slate-200 bg-white hover:border-slate-400 hover:shadow-md hover:scale-[1.02]"
                      } ${
                        isLoading
                          ? "opacity-60 cursor-not-allowed"
                          : "cursor-pointer"
                      }`}
                    >
                      <div className="text-center">
                        <div
                          className={`text-lg font-semibold mb-2 ${
                            selectedModel === model.id
                              ? "text-slate-900"
                              : "text-slate-700"
                          }`}
                        >
                          {model.name}
                        </div>
                        <div className="h-20 bg-white rounded-lg flex items-center justify-center overflow-hidden mb-2">
                          <Image
                            src={`/media/variants/${model.id}-${selectedColor}-tyre1.png`}
                            alt={model.name}
                            width={120}
                            height={80}
                            className="object-contain h-full w-auto"
                            unoptimized
                          />
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Body Color Selection */}
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-4">
                  Select Body Color
                </h2>
                <div className="grid grid-cols-3 gap-4">
                  {colorOptions.map((color) => (
                    <button
                      key={color.id}
                      onClick={() => handleColorChange(color.id)}
                      disabled={isLoading}
                      className={`p-4 rounded-xl border-2 transition-all duration-300 transform ${
                        selectedColor === color.id
                          ? "border-slate-900 bg-slate-50 shadow-lg scale-105 ring-2 ring-slate-200"
                          : "border-slate-200 bg-white hover:border-slate-400 hover:shadow-md hover:scale-[1.02]"
                      } ${
                        isLoading
                          ? "opacity-60 cursor-not-allowed"
                          : "cursor-pointer"
                      }`}
                    >
                      <div className="text-center">
                        <div
                          className={`text-lg font-semibold mb-3 ${
                            selectedColor === color.id
                              ? "text-slate-900"
                              : "text-slate-700"
                          }`}
                        >
                          {color.name}
                        </div>
                        <div
                          className="h-16 rounded-lg mx-auto border-2 border-slate-200"
                          style={{ backgroundColor: color.preview }}
                        ></div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Tyre Selection */}
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-4">
                  Select Tyre Design
                </h2>
                <div className="grid grid-cols-3 gap-4">
                  {tyreOptions.map((tyre) => (
                    <button
                      key={tyre.id}
                      onClick={() => handleTyreChange(tyre.id)}
                      disabled={isLoading}
                      className={`p-4 rounded-xl border-2 transition-all duration-300 transform ${
                        selectedTyre === tyre.id
                          ? "border-slate-900 bg-slate-50 shadow-lg scale-105 ring-2 ring-slate-200"
                          : "border-slate-200 bg-white hover:border-slate-400 hover:shadow-md hover:scale-[1.02]"
                      } ${
                        isLoading
                          ? "opacity-60 cursor-not-allowed"
                          : "cursor-pointer"
                      }`}
                    >
                      <div className="text-center">
                        <div
                          className={`text-sm font-semibold mb-2 ${
                            selectedTyre === tyre.id
                              ? "text-slate-900"
                              : "text-slate-700"
                          }`}
                        >
                          {tyre.name}
                        </div>
                        <div className="h-24 bg-white rounded-lg flex items-center justify-center overflow-hidden">
                          <Image
                            src={tyre.image}
                            alt={tyre.name}
                            width={100}
                            height={100}
                            className="object-contain h-full w-auto rounded-lg"
                          />
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Summary */}
              <div className="bg-slate-50 rounded-xl p-6 border border-slate-200">
                <h3 className="text-xl font-bold text-slate-900 mb-4">
                  Configuration Summary
                </h3>
                <div className="space-y-2 text-slate-700">
                  <div className="flex justify-between">
                    <span className="font-medium">Model:</span>
                    <span className="text-slate-900">
                      {carModels.find((m) => m.id === selectedModel)?.name}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Color:</span>
                    <span className="text-slate-900">
                      {colorOptions.find((c) => c.id === selectedColor)?.name}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Tyre:</span>
                    <span className="text-slate-900">
                      {tyreOptions.find((t) => t.id === selectedTyre)?.name}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Preview Panel */}
            <div className="lg:sticky lg:top-24">
              <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 p-8 relative overflow-hidden">
                <h2 className="text-2xl font-bold text-slate-900 mb-6 text-center relative z-10">
                  Your Configuration
                </h2>

                <div className="relative h-96 bg-white rounded-xl overflow-hidden mb-6 flex items-center justify-center">
                  {/* Loading Overlay */}
                  {isLoading && (
                    <div className="absolute inset-0 z-20 bg-white/80 backdrop-blur-md flex flex-col items-center justify-center">
                      {/* Animated Spinner */}
                      <div className="relative mb-6">
                        <div className="w-16 h-16 border-4 border-slate-200 border-t-slate-900 rounded-full animate-spin"></div>
                      </div>

                      {/* Loading Message */}
                      <div className="text-center px-6">
                        <p className="text-xl font-semibold text-slate-900 mb-2 animate-pulse">
                          {loadingMessage}
                        </p>
                        <div className="flex space-x-1 justify-center mt-4">
                          <div
                            className="w-2 h-2 bg-slate-600 rounded-full animate-bounce"
                            style={{ animationDelay: "0s" }}
                          ></div>
                          <div
                            className="w-2 h-2 bg-slate-600 rounded-full animate-bounce"
                            style={{ animationDelay: "0.2s" }}
                          ></div>
                          <div
                            className="w-2 h-2 bg-slate-600 rounded-full animate-bounce"
                            style={{ animationDelay: "0.4s" }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Car Image with blur effect during loading */}
                  <div
                    className={`relative w-full h-full flex items-center justify-center transition-all duration-500 ${
                      isLoading ? "blur-md scale-95" : "blur-0 scale-100"
                    }`}
                  >
                    {!imageError ? (
                      <Image
                        key={imageKey}
                        src={getVariantImage()}
                        alt="Configured car"
                        width={800}
                        height={600}
                        className={`object-contain h-full w-auto rounded-lg transition-all duration-700 ${
                          imageLoaded
                            ? "opacity-100 scale-100"
                            : "opacity-0 scale-95"
                        }`}
                        unoptimized
                        onLoad={() => setImageLoaded(true)}
                        onError={() => setImageError(true)}
                      />
                    ) : (
                      <Image
                        key={imageKey}
                        src={getDisplayImage()}
                        alt="Configured car"
                        width={800}
                        height={600}
                        className={`object-contain h-full w-auto rounded-lg transition-all duration-700 ${
                          imageLoaded
                            ? "opacity-100 scale-100"
                            : "opacity-0 scale-95"
                        }`}
                        unoptimized
                        onLoad={() => setImageLoaded(true)}
                      />
                    )}
                  </div>

                  {/* Shine effect overlay */}
                  {!isLoading && (
                    <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-xl">
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full animate-shimmer"></div>
                    </div>
                  )}
                </div>

                {/* Action Button */}
                <div className="text-center relative z-10">
                  <button
                    className={`px-8 py-4 rounded-lg font-semibold text-lg w-full transition-all duration-300 transform ${
                      isLoading
                        ? "bg-slate-300 text-slate-500 cursor-not-allowed"
                        : "bg-slate-900 text-white hover:bg-slate-800 hover:scale-105 shadow-lg hover:shadow-xl"
                    }`}
                    disabled={isLoading}
                  >
                    {isLoading ? "Configuring..." : "Save Configuration"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-2xl font-bold text-slate-900 mb-4">
                PSE <span className="text-blue-600">Cars</span>
              </h3>
              <p className="text-slate-600">
                Premium automobiles crafted with precision and passion.
              </p>
            </div>
            <div>
              <h4 className="text-slate-900 font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2">
                <li>
                  <Link
                    href="/"
                    className="text-slate-600 hover:text-blue-600 transition-colors"
                  >
                    Home
                  </Link>
                </li>
                <li>
                  <Link
                    href="/cars"
                    className="text-slate-600 hover:text-blue-600 transition-colors"
                  >
                    Cars Overview
                  </Link>
                </li>
                <li>
                  <Link
                    href="/configurator"
                    className="text-slate-600 hover:text-blue-600 transition-colors"
                  >
                    Configurator
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-slate-900 font-semibold mb-4">Contact</h4>
              <p className="text-slate-600">Email: info@psecars.com</p>
              <p className="text-slate-600">Phone: +49 (0) 123 456 789</p>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-slate-200 text-center text-slate-600">
            <p>&copy; 2024 PSE Cars. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
