"use client";
import { useState, useEffect } from "react";
import axios from "axios";
import { FiEdit2, FiCheck } from "react-icons/fi";

export default function BalanceCard({ companyId, initialBalance }: { companyId: string; initialBalance: number }) {
  const [balance, setBalance] = useState<number>(initialBalance || 0);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setBalance(initialBalance || 0);
  }, [initialBalance]);

  const handleUpdate = async () => {
    try {
      setLoading(true);
      await axios.put("/api/company", { id: companyId, balance: Number(balance) || 0 });
      setIsEditing(false);
    } catch (err) {
      console.error("Failed to update balance", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 p-6 rounded-xl flex items-center justify-between shadow-lg">
      <div>
        <p className="text-slate-400 text-sm font-medium">Initial / Current Balance</p>
        {isEditing ? (
          <input
            type="number"
            value={isNaN(balance) ? "" : balance}
            onChange={(e) => setBalance(parseFloat(e.target.value) || 0)}
            className="bg-slate-800 text-white font-bold text-2xl mt-1 px-2 py-1 rounded outline-none border border-blue-500 w-48"
          />
        ) : (
          <h2 className="text-3xl font-bold text-white mt-1">${(balance || 0).toLocaleString()}</h2>
        )}
      </div>
      <div>
        {isEditing ? (
          <button
            onClick={handleUpdate}
            disabled={loading}
            className="p-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg text-white transition flex items-center gap-1"
          >
            <FiCheck size={18} /> Save
          </button>
        ) : (
          <button
            onClick={() => setIsEditing(true)}
            className="p-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-300 hover:text-white transition flex items-center gap-1 border border-slate-700"
          >
            <FiEdit2 size={18} /> Edit
          </button>
        )}
      </div>
    </div>
  );
}