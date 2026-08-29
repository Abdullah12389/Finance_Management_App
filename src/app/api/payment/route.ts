import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// READ ALL PAYMENTS (Global)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const companyId = searchParams.get("companyId");

    // Optional query parameter filtering by companyId if passed explicitly
    const payments = await prisma.payment.findMany({
      where: companyId ? { companyId } : undefined,
      include: { company: true },
    });

    return NextResponse.json(payments, { status: 200 });
  } catch (error) {
    console.error("Error fetching all payments:", error);
    return NextResponse.json(
      { error: "Internal Server Error: Failed to fetch payments" },
      { status: 500 }
    );
  }
}

// CREATE PAYMENT
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, amount, interval, type, repeat, startAt, companyId } = body;

    if (!name || amount === undefined || !interval || repeat === undefined || !startAt || !companyId) {
      return NextResponse.json(
        { error: "Bad Request: Missing required payment fields" },
        { status: 400 }
      );
    }

    const newPayment = await prisma.payment.create({
      data: {
        name,
        amount,
        interval,
        type,
        repeat,
        startAt: new Date(startAt),
        companyId,
      },
    });

    return NextResponse.json(
      { message: "Payment created successfully", payment: newPayment },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating payment:", error);
    return NextResponse.json(
      { error: "Internal Server Error: Failed to create payment" },
      { status: 500 }
    );
  }
}