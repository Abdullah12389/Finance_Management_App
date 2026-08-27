"use client";
import { useEffect, useState } from "react";
import axios from "axios";
import BalanceCard from "../components/BalanceCard";
import PaymentsTab from "../components/PaymentsTab";
import CashBurnChart from "../components/CashBurnChart";

export default function DashboardPage() {
  const [companyId, setCompanyId] = useState<string | null>(null);
  const [balance, setBalance] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const storedId = localStorage.getItem("companyId");
        if (storedId) {
          const { data } = await axios.post("/api/company", { data: { companyId: storedId } });
          if (data.message === "Approved") {
            setCompanyId(storedId);
            // Fetch company balance details
            const companyRes = await axios.get(`/api/company?id=${storedId}`);
            setBalance(companyRes.data.balance || 0);
          }
        } else {
          const { data } = await axios.get("/api/company");
          localStorage.setItem("companyId", data.companyId);
          setCompanyId(data.companyId);
        }
      } catch (err) {
        console.error("Dashboard initialization error", err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">Loading Dashboard...</div>;
  }

  return (
    <main className="min-h-screen bg-slate-950 p-6 lg:p-10 space-y-6">
      {/* Top Section: Balance Card */}
      {companyId && <BalanceCard companyId={companyId} initialBalance={balance} />}

      {/* Bottom Section: Side-by-Side Tabs Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {companyId && <PaymentsTab companyId={companyId} />}
        <CashBurnChart />
      </div>
    </main>
  );
}