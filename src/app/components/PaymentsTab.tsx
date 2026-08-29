"use client";
import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { FiPlus, FiEdit3, FiTrash2 } from "react-icons/fi";
import PaymentForm from "./PaymentForm";

interface Payment {
  id: string;
  name: string;
  amount: number;
  interval: string;
  type: string;
  repeat: boolean;
  startAt: string;
}

export default function PaymentsTab({ companyId }: { companyId: string }) {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);

  const fetchPayments = useCallback(async () => {
    try {
      setLoading(true);
      const res = await axios.get("/api/company/payments");
      setPayments(res.data.payments || []);
    } catch (err) {
      console.error("Error loading payments", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this payment?")) return;
    try {
      await axios.delete(`/api/payment/${id}`);
      fetchPayments();
    } catch (err) {
      console.error("Failed to delete payment", err);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-lg h-full flex flex-col">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-semibold text-white">Company Payments</h3>
        <button
          onClick={() => {
            setSelectedPayment(null);
            setIsModalOpen(true);
          }}
          className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium px-3 py-2 rounded-lg transition"
        >
          <FiPlus size={16} /> Add Payment
        </button>
      </div>

      {loading ? (
        <div className="text-slate-400 p-4 text-sm">Loading payments...</div>
      ) : payments.length === 0 ? (
        <p className="text-slate-500 text-sm py-8 text-center">No payments recorded yet.</p>
      ) : (
        <div className="overflow-y-auto max-h-[350px] space-y-3 pr-2">
          {payments.map((p) => (
            <div key={p.id} className="bg-slate-800/60 border border-slate-700/60 p-4 rounded-lg flex justify-between items-center">
              <div>
                <h4 className="font-medium text-white">{p.name}</h4>
                <p className="text-xs text-slate-400">
                  {p.interval} | Repeats: {p.repeat ? "Yes" : "No"} | Start: {new Date(p.startAt).toLocaleDateString()}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className={`${p.type==="credit"?"text-emerald-400":"text-red-400"} font-bold`}>-${p.amount}</span>
                <button
                  onClick={() => {
                    setSelectedPayment(p);
                    setIsModalOpen(true);
                  }}
                  className="text-slate-400 hover:text-white p-1 transition"
                >
                  <FiEdit3 size={16} />
                </button>
                <button
                  onClick={() => handleDelete(p.id)}
                  className="text-slate-400 hover:text-rose-400 p-1 transition"
                >
                  <FiTrash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {isModalOpen && (
        <PaymentForm
          companyId={companyId}
          paymentToEdit={selectedPayment}
          onClose={() => setIsModalOpen(false)}
          onSaved={fetchPayments}
        />
      )}
    </div>
  );
}