import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("company_token")?.value;

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const company = await prisma.company.findFirst({
      where: { token },
      include: { payments: true },
    });

    if (!company) {
      return NextResponse.json({ error: "Company not found" }, { status: 404 });
    }

    const { searchParams } = new URL(request.url);
    const yearsParam = parseFloat(searchParams.get("years") || "1");
    const maxYears = Math.min(Math.max(yearsParam, 0.5), 5); // Limit between 6M and 5Y

    const startDate = new Date();
    const timelineData: { date: string; cashBurn: number }[] = [];
    
    let currentBalance = company.balance;
    const totalMonths = Math.round(maxYears * 12);

    for (let i = 0; i <= totalMonths; i++) {
      const targetDate = new Date(startDate.getFullYear(), startDate.getMonth() + i, 1);
      const monthLabel = targetDate.toLocaleString("default", { month: "short", year: "2-digit" });

      let monthlyBurn = 0;
      company.payments.forEach((payment) => {
        const pStart = new Date(payment.startAt);
        const amount = Number(payment.amount) || 0;

        const isStarted = pStart <= targetDate;
        const isSameMonthYear = 
          pStart.getFullYear() === targetDate.getFullYear() && 
          pStart.getMonth() === targetDate.getMonth();

        // Condition: It's a repeating payment that has started, OR it's a one-time payment for this exact month
        const appliesThisMonth = (payment.repeat && isStarted) || (!payment.repeat && isSameMonthYear);

        if (appliesThisMonth) {
          if (payment.type === "credit") {
            monthlyBurn += amount;
          } else {
            monthlyBurn -= amount;
          }
        }
      });

      currentBalance += monthlyBurn;
      timelineData.push({
        date: monthLabel,
        cashBurn: Math.round(currentBalance * 100) / 100,
      });
    }

    return NextResponse.json({ timeline: timelineData }, { status: 200 });
  } catch (error) {
    console.error("Error generating cash burn analytics:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}