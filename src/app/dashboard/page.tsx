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

  const initializeDashboard = async () => {
    try {
      const storedId = localStorage.getItem("companyId");
      
      if (storedId) {
        try {
          // Attempt to validate existing token/ID
          const { data: approvalData } = await axios.post("/api/company", { 
            data: { companyId: storedId } 
          });

          if (approvalData.message === "Approved") {
            const companyRes = await axios.get(`/api/company?id=${storedId}`);
            setCompanyId(storedId);
            setBalance(companyRes.data.balance || 0);
            return;
          }
        } catch (validationErr) {
          console.warn("Stored company ID is invalid or expired, generating a new one...", validationErr);
        }
      }

      // Fallback: Create a brand new company if none existed or validation failed
      const { data: newCompanyData } = await axios.get("/api/company");
      const newId = newCompanyData.companyId;
      
      localStorage.setItem("companyId", newId);
      setCompanyId(newId);
      setBalance(newCompanyData.balance || 0);

    } catch (err) {
      console.error("Critical dashboard initialization error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    initializeDashboard();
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