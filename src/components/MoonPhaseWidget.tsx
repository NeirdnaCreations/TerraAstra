import React, { useState } from "react";
import type { MoonPhaseData } from "../lib/api-service";

export default function MoonPhaseWidget() {
  const [latitude, setLatitude] = useState("-33.8688");
  const [longitude, setLongitude] = useState("151.2093");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [moonData, setMoonData] = useState<any>(null);
  const [moonImage, setMoonImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFetchMoonPhase = async (e: React.FormEvent) => {
    e.preventDefault();

    setLoading(true);
    setError(null);
    setMoonData(null);
    setMoonImage(null);

    try {
      const response = await fetch("/api/moon-phase", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          latitude: parseFloat(latitude),
          longitude: parseFloat(longitude),
          date,
        }),
      });

      console.log("Response status:", response.status);
      const data = await response.json();
      console.log("Moon phase data:", data);

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch moon phase");
      }

      setMoonData(data);

      // Extract SVG image URL from data.data.imageUrl
      if (data.data && data.data.imageUrl) {
        setMoonImage(data.data.imageUrl);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error occurred");
      console.error("Error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-slate-900 rounded-lg">
      <h2 className="text-2xl font-bold text-white mb-6">🌙 Moon Phase</h2>

      {/* Form */}
      <form onSubmit={handleFetchMoonPhase} className="mb-8 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-slate-400 text-sm mb-2">
              Latitude
            </label>
            <input
              type="number"
              step="0.0001"
              value={latitude}
              onChange={(e) => setLatitude(e.target.value)}
              className="w-full px-4 py-2 rounded bg-slate-800 text-white border border-slate-700 focus:border-blue-500 focus:outline-none"
              placeholder="-33.8688"
            />
          </div>
          <div>
            <label className="block text-slate-400 text-sm mb-2">
              Longitude
            </label>
            <input
              type="number"
              step="0.0001"
              value={longitude}
              onChange={(e) => setLongitude(e.target.value)}
              className="w-full px-4 py-2 rounded bg-slate-800 text-white border border-slate-700 focus:border-blue-500 focus:outline-none"
              placeholder="151.2093"
            />
          </div>
        </div>

        <div>
          <label className="block text-slate-400 text-sm mb-2">Date</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full px-4 py-2 rounded bg-slate-800 text-white border border-slate-700 focus:border-blue-500 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-600 text-white font-semibold rounded transition-colors"
        >
          {loading ? "Fetching..." : "Get Moon Phase"}
        </button>
      </form>

      {/* Error Message */}
      {error && (
        <div className="p-4 bg-red-900/20 border border-red-700 rounded text-red-200 mb-6">
          {error}
        </div>
      )}

      {/* Results */}
      {moonData && (
        <div className="bg-slate-800 rounded-lg p-6 space-y-4">
          {/* Moon Image */}
          {moonImage && (
            <div className="flex justify-center bg-slate-900 rounded p-4">
              <img
                src={moonImage}
                alt="Moon Phase"
                className="w-full max-w-md h-auto"
              />
            </div>
          )}

          <div>
            <h3 className="text-xl font-bold text-white mb-4">
              {moonData.data?.phase?.name || "Moon Phase"}
            </h3>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Phase Information */}
            <div className="bg-slate-700/50 p-3 rounded">
              <p className="text-slate-400 text-sm">Phase Name</p>
              <p className="text-white font-semibold">
                {moonData.data?.phase?.name}
              </p>
            </div>

            <div className="bg-slate-700/50 p-3 rounded">
              <p className="text-slate-400 text-sm">Illumination</p>
              <p className="text-white font-semibold">
                {(moonData.data?.illumination * 100).toFixed(1)}%
              </p>
            </div>

            <div className="bg-slate-700/50 p-3 rounded">
              <p className="text-slate-400 text-sm">Phase Angle</p>
              <p className="text-white font-semibold">
                {moonData.data?.phase?.angle?.toFixed(2)}°
              </p>
            </div>

            <div className="bg-slate-700/50 p-3 rounded">
              <p className="text-slate-400 text-sm">Distance</p>
              <p className="text-white font-semibold">
                {moonData.data?.distance?.km?.toLocaleString()} km
              </p>
            </div>

            {/* Coordinates */}
            <div className="bg-slate-700/50 p-3 rounded">
              <p className="text-slate-400 text-sm">Right Ascension</p>
              <p className="text-white font-mono text-sm">
                {moonData.data?.coordinates?.rightAscension?.string}
              </p>
            </div>

            <div className="bg-slate-700/50 p-3 rounded">
              <p className="text-slate-400 text-sm">Declination</p>
              <p className="text-white font-mono text-sm">
                {moonData.data?.coordinates?.declination?.string}
              </p>
            </div>
          </div>

          {/* Raw Data */}
          <details className="mt-4">
            <summary className="text-slate-400 cursor-pointer hover:text-slate-300">
              View Raw JSON
            </summary>
            <pre className="mt-2 p-3 bg-slate-900 rounded text-xs text-slate-300 overflow-auto max-h-48">
              {JSON.stringify(moonData, null, 2)}
            </pre>
          </details>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="text-center text-slate-400">Fetching moon phase...</div>
      )}

      {/* Empty State */}
      {!loading && !moonData && !error && (
        <div className="text-center text-slate-500">
          Enter location and date to see moon phase information
        </div>
      )}
    </div>
  );
}
