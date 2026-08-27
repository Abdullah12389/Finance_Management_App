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

    return NextResponse.json(
      { companyId: company.id, payments: company.payments },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error fetching company payments:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}