import React, { useState } from "react";
import type { CelestialObject } from "../lib/types";

export default function ObjectSearch() {
  const [searchQuery, setSearchQuery] = useState("");
  const [objectData, setObjectData] = useState<CelestialObject | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!searchQuery.trim()) {
      setError("Please enter an object name");
      return;
    }

    setLoading(true);
    setError(null);
    setObjectData(null);

    try {
      const encodedName = encodeURIComponent(searchQuery);
      const url = `/api/object-info?name=${encodedName}`;
      console.log("Fetching from URL:", url);

      const response = await fetch(url);

      console.log("Response status:", response.status);
      const responseData = await response.json();
      console.log("Response data:", responseData);

      if (!response.ok) {
        throw new Error(responseData.error || "Failed to fetch object data");
      }

      setObjectData(responseData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error occurred");
      console.error("Error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-slate-900 rounded-lg">
      <h2 className="text-2xl font-bold text-white mb-6">
        🔭 Search Celestial Objects
      </h2>

      {/* Search Form */}
      <form onSubmit={handleSearch} className="mb-8">
        <div className="flex gap-2">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Enter object name (e.g., Orion Nebula, Andromeda)"
            className="flex-1 px-4 py-2 rounded bg-slate-800 text-white placeholder-slate-400 border border-slate-700 focus:border-blue-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-600 text-white font-semibold rounded transition-colors"
          >
            {loading ? "Searching..." : "Search"}
          </button>
        </div>
      </form>

      {/* Error Message */}
      {error && (
        <div className="p-4 bg-red-900/20 border border-red-700 rounded text-red-200 mb-6">
          {error}
        </div>
      )}

      {/* Results */}
      {objectData && (
        <div className="bg-slate-800 rounded-lg p-6 space-y-4">
          <div>
            <h3 className="text-xl font-bold text-white">{objectData.name}</h3>
            <p className="text-sm text-slate-400">ID: {objectData.id}</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Type */}
            <div className="bg-slate-700/50 p-3 rounded">
              <p className="text-slate-400 text-sm">Type</p>
              <p className="text-white font-semibold">{objectData.type.name}</p>
            </div>

            {/* Constellation */}
            <div className="bg-slate-700/50 p-3 rounded">
              <p className="text-slate-400 text-sm">Constellation</p>
              <p className="text-white font-semibold">
                {objectData.position.constellation.name}
                {objectData.position.constellation.short &&
                  ` (${objectData.position.constellation.short})`}
              </p>
            </div>

            {/* Right Ascension */}
            <div className="bg-slate-700/50 p-3 rounded">
              <p className="text-slate-400 text-sm">Right Ascension</p>
              <p className="text-white font-mono text-sm">
                {objectData.position.equatorial.rightAscension.string}
              </p>
            </div>

            {/* Declination */}
            <div className="bg-slate-700/50 p-3 rounded">
              <p className="text-slate-400 text-sm">Declination</p>
              <p className="text-white font-mono text-sm">
                {objectData.position.equatorial.declination.string}
              </p>
            </div>
          </div>

          {/* Cross Identifications */}
          {objectData.crossIdentification &&
            objectData.crossIdentification.length > 0 && (
              <div className="bg-slate-700/50 p-3 rounded">
                <p className="text-slate-400 text-sm mb-2">Also Known As</p>
                <div className="flex flex-wrap gap-2">
                  {objectData.crossIdentification.map((id, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-1 bg-slate-600 text-slate-100 text-sm rounded"
                    >
                      {id.name}
                    </span>
                  ))}
                </div>
              </div>
            )}

          {/* Raw Data (for debugging) */}
          <details className="mt-4">
            <summary className="text-slate-400 cursor-pointer hover:text-slate-300">
              View Raw JSON
            </summary>
            <pre className="mt-2 p-3 bg-slate-900 rounded text-xs text-slate-300 overflow-auto max-h-48">
              {JSON.stringify(objectData, null, 2)}
            </pre>
          </details>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="text-center text-slate-400">
          Searching for "{searchQuery}"...
        </div>
      )}

      {/* Empty State */}
      {!loading && !objectData && !error && (
        <div className="text-center text-slate-500">
          Search for a celestial object to see its details
        </div>
      )}
    </div>
  );
}
