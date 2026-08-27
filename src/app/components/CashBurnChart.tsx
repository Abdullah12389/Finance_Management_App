"use client";
import { useState, useEffect } from "react";
import axios from "axios";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

export default function CashBurnChart() {
  const [years, setYears] = useState<number>(1);
  const [data, setData] = useState<{ date: string; cashBurn: number }[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchChartData = async (selectedYears: number) => {
    try {
      setLoading(true);
      const res = await axios.get(`/api/analytics/cash-burn?years=${selectedYears}`);
      setData(res.data.timeline || []);
    } catch (err) {
      console.error("Error fetching analytics", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchChartData(years);
  }, [years]);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-lg flex flex-col h-full">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <h3 className="text-xl font-semibold text-white">Cash Burn Projection</h3>
        <div className="flex items-center gap-2 bg-slate-800 p-1 rounded-lg border border-slate-700">
          {[0.5, 1, 2, 3, 4, 5].map((yr) => (
            <button
              key={yr}
              onClick={() => setYears(yr)}
              className={`px-3 py-1 text-xs font-medium rounded-md transition ${
                years === yr ? "bg-blue-600 text-white" : "text-slate-400 hover:text-white"
              }`}
            >
              {yr < 1 ? "6M" : `${yr}Y`}
            </button>
          ))}
        </div>
      </div>

      <div className="w-full h-[300px] flex items-center justify-center">
        {loading ? (
          <span className="text-slate-500 animate-pulse">Generating graph points...</span>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} />
              <Tooltip
                contentStyle={{ backgroundColor: "#1e293b", borderColor: "#334155", color: "#fff" }}
              />
              <Line type="monotone" dataKey="cashBurn" stroke="#3b82f6" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}