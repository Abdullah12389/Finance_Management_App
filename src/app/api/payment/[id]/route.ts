import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type Context = {
  params: Promise<{ id: string }>;
};

// READ Single Payment
export async function GET(request: NextRequest, context: Context) {
  try {
    const { id } = await context.params;
    const payment = await prisma.payment.findUnique({
      where: { id },
      include: { company: true },
    });

    if (!payment) {
      return NextResponse.json({ error: "Payment not found" }, { status: 404 });
    }

    return NextResponse.json(payment, { status: 200 });
  } catch (error) {
    console.error("Error fetching payment:", error);
    return NextResponse.json(
      { error: "Internal Server Error: Failed to fetch payment" },
      { status: 500 }
    );
  }
}

// UPDATE Payment
export async function PUT(request: NextRequest, context: Context) {
  try {
    const { id } = await context.params;
    const body = await request.json();
    const { name, amount, interval, type, repeat, startAt } = body;

    const updatedPayment = await prisma.payment.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(amount !== undefined && { amount }),
        ...(interval && { interval }),
        ...(type && {type}),
        ...(repeat !== undefined && { repeat }),
        ...(startAt && { startAt: new Date(startAt) }),
      },
    });

    return NextResponse.json(
      { message: "Payment updated successfully", payment: updatedPayment },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error updating payment:", error);
    return NextResponse.json(
      { error: "Internal Server Error: Failed to update payment" },
      { status: 500 }
    );
  }
}

// DELETE Payment
export async function DELETE(request: NextRequest, context: Context) {
  try {
    const { id } = await context.params;

    await prisma.payment.delete({
      where: { id },
    });

    return NextResponse.json(
      { message: "Payment deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting payment:", error);
    return NextResponse.json(
      { error: "Internal Server Error: Failed to delete payment" },
      { status: 500 }
    );
  }
}