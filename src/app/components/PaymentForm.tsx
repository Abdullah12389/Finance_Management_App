"use client";
import { useState, useEffect } from "react";
import axios from "axios";
import { FiX } from "react-icons/fi";

interface PaymentFormProps {
  companyId: string;
  paymentToEdit?: {
    id: string;
    name: string;
    amount: number;
    type: string;
    interval: string;
    repeat: boolean;
    startAt: string;
  } | null;
  onClose: () => void;
  onSaved: () => void;
}

export default function PaymentForm({ companyId, paymentToEdit, onClose, onSaved }: PaymentFormProps) {
  const [name, setName] = useState("");
  const [amount, setAmount] = useState<number>(0);
  const [interval, setInterval] = useState("monthly");
  const [type, setType] = useState("debit");
  const [repeat, setRepeat] = useState(true);
  const [startAt, setStartAt] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (paymentToEdit) {
      setName(paymentToEdit.name);
      setAmount(paymentToEdit.amount);
      setInterval(paymentToEdit.interval);
      setRepeat(paymentToEdit.repeat);
      setType(paymentToEdit.type)
      setStartAt(paymentToEdit.startAt.split("T")[0]); // format date for input
    }
  }, [paymentToEdit]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      if (paymentToEdit) {
        await axios.put(`/api/payment/${paymentToEdit.id}`, {
          name,
          amount,
          interval,
          type,
          repeat,
          startAt,
        });
      } else {
        await axios.post("/api/payment", {
          name,
          amount,
          interval,
          type,
          repeat,
          startAt,
          companyId,
        });
      }
      onSaved();
      onClose();
    } catch (err) {
      console.error("Error saving payment", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-white">
          <FiX size={20} />
        </button>
        <h3 className="text-xl font-bold text-white mb-6">
          {paymentToEdit ? "Edit Payment" : "Add New Payment"}
        </h3>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Payment Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Server Hosting"
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1">Amount ($)</label>
            <input
              type="number"
              required
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(parseFloat(e.target.value))}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Interval</label>
              <select
                value={interval}
                onChange={(e) => setInterval(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-blue-500"
              >
                <option value="monthly">Monthly</option>
                <option value="yearly">Yearly</option>
                <option value="weekly">Weekly</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Start Date</label>
              <input
                type="date"
                required
                value={startAt}
                onChange={(e) => setStartAt(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-blue-500"
              />
            </div>
          </div>


          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Type</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-blue-500"
              >
                <option value="debit">Debit</option>
                <option value="credit">Credit</option>
              </select>
            </div>
            <div className="flex items-center gap-2 pt-2">
              <input
                type="checkbox"
                id="repeat"
                checked={repeat}
                onChange={(e) => setRepeat(e.target.checked)}
                className="rounded bg-slate-800 border-slate-700 text-blue-600 focus:ring-blue-500"
              />
              <label htmlFor="repeat" className="text-sm text-slate-300">Repeat Automatically</label>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-4 bg-blue-600 hover:bg-blue-500 text-white font-medium py-2.5 rounded-lg transition"
          >
            {loading ? "Saving..." : paymentToEdit ? "Update Payment" : "Create Payment"}
          </button>
        </form>
      </div>
    </div>
  );
}