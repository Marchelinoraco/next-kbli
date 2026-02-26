"use client";

import { useEffect, useMemo, useState } from "react";
import {
  PieChart,
  Pie,
  Tooltip,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
} from "recharts";

type News = {
  judul: string;
  kbli_code: string;
  kbli_label: string;
  confidence: number;
  url: string;
};

export default function Dashboard() {
  const [summary, setSummary] = useState<Record<string, number>>({});
  const [data, setData] = useState<News[]>([]);
  const [kbliFilter, setKbliFilter] = useState("ALL");
  const [minConfidence, setMinConfidence] = useState(0.5);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/kbli")
      .then((res) => res.json())
      .then((json) => {
        setSummary(json.summary);
        setData(json.data);
        setLoading(false);
      })
      .catch(() => {
        setError("❌ Data tidak dapat dimuat");
        setLoading(false);
      });
  }, []);

  const COLORS = [
    "#3b82f6",
    "#22c55e",
    "#ef4444",
    "#f59e0b",
    "#a855f7",
    "#14b8a6",
    "#e11d48",
  ];

  const pieData = Object.entries(summary).map(([k, v]) => ({
    name: k,
    value: v,
  }));

  const filteredData = useMemo(
    () =>
      data.filter(
        (d) =>
          (kbliFilter === "ALL" || d.kbli_code === kbliFilter) &&
          d.confidence >= minConfidence,
      ),
    [data, kbliFilter, minConfidence],
  );

  const avgConfidence =
    filteredData.reduce((a, b) => a + b.confidence, 0) /
    (filteredData.length || 1);

  if (loading)
    return (
      <div className="p-6 text-gray-700 dark:text-gray-200">
        ⏳ Memuat dashboard...
      </div>
    );

  if (error)
    return <div className="p-6 text-red-600 dark:text-red-400">{error}</div>;

  return (
    <div className="p-6 space-y-8 bg-gray-50 dark:bg-slate-950 min-h-screen">
      {/* HEADER */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          📊 Dashboard Tren KBLI Manado
        </h1>
        <p className="text-gray-600 dark:text-gray-300 text-sm">
          Monitoring fenomena ekonomi & sosial berbasis berita
        </p>
      </div>

      {/* KPI */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <KpiCard title="Total Berita" value={filteredData.length} />
        <KpiCard
          title="Jumlah KBLI"
          value={[...new Set(filteredData.map((d) => d.kbli_code))].length}
        />
        <KpiCard
          title="Confidence Rata-rata"
          value={`${(avgConfidence * 100).toFixed(1)}%`}
        />
      </div>

      {/* FILTER */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-lg shadow flex flex-wrap gap-4 items-center">
        <div>
          <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
            KBLI
          </label>
          <select
            className="ml-2 border rounded px-2 py-1 bg-white dark:bg-slate-800 dark:text-white"
            value={kbliFilter}
            onChange={(e) => setKbliFilter(e.target.value)}
          >
            <option value="ALL">ALL</option>
            {[...new Set(data.map((d) => d.kbli_code))].map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-sm font-medium text-gray-700 dark:text-gray-200">
            Confidence ≥ {minConfidence}
          </label>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={minConfidence}
            onChange={(e) => setMinConfidence(Number(e.target.value))}
            className="ml-2"
          />
        </div>
      </div>

      {/* CHARTS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {["Distribusi KBLI", "Jumlah Berita per KBLI"].map((title, idx) => (
          <div
            key={idx}
            className="bg-white dark:bg-slate-900 rounded-lg shadow p-4"
          >
            <h3 className="font-semibold mb-2 text-gray-800 dark:text-white">
              {title}
            </h3>
            <div style={{ width: "100%", height: 350 }}>
              <ResponsiveContainer>
                {idx === 0 ? (
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      outerRadius={130}
                      label
                    >
                      {pieData.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                ) : (
                  <BarChart data={pieData}>
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="value" fill="#3b82f6" />
                  </BarChart>
                )}
              </ResponsiveContainer>
            </div>
          </div>
        ))}
      </div>

      {/* TABLE */}
      <div className="bg-white dark:bg-slate-900 rounded-lg shadow overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-100 dark:bg-slate-800">
            <tr>
              <th className="p-3 text-left text-gray-700 dark:text-gray-200">
                Judul
              </th>
              <th className="p-3 text-gray-700 dark:text-gray-200">KBLI</th>
              <th className="p-3 text-gray-700 dark:text-gray-200">
                Confidence
              </th>
              <th className="p-3 text-gray-700 dark:text-gray-200">Link</th>
            </tr>
          </thead>
          <tbody>
            {filteredData.slice(0, 30).map((row, i) => (
              <tr
                key={i}
                className="border-t border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800"
              >
                <td className="p-3 text-gray-800 dark:text-gray-200 max-w-md">
                  {row.judul}
                </td>
                <td className="p-3 text-center font-medium text-gray-800 dark:text-gray-200">
                  {row.kbli_code}
                </td>
                <td className="p-3 text-center text-gray-800 dark:text-gray-200">
                  {(row.confidence * 100).toFixed(1)}%
                </td>
                <td className="p-3 text-center">
                  <a
                    href={row.url}
                    target="_blank"
                    className="text-blue-600 dark:text-blue-400 underline"
                  >
                    Buka
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function KpiCard({ title, value }: { title: string; value: string | number }) {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-lg shadow p-4">
      <p className="text-sm text-gray-500 dark:text-gray-400">{title}</p>
      <p className="text-2xl font-bold text-gray-900 dark:text-white">
        {value}
      </p>
    </div>
  );
}
