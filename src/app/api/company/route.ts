import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import crypto from "crypto";

// CREATE Company & Set Cookie (GET)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (id) {
      const company = await prisma.company.findUnique({
        where: { id },
        include: { payments: true },
      });
      if (!company) {
        return NextResponse.json({ error: "Company not found" }, { status: 404 });
      }
      return NextResponse.json(company, { status: 200 });
    }

    // Default action: Create a new company if no ID is passed
    const token = crypto.randomBytes(32).toString("hex");
    const newCompany = await prisma.company.create({
      data: { token },
    });

    const cookieStore = await cookies();
    cookieStore.set({
      name: "company_token",
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return NextResponse.json(
      { message: "Company Created", companyId: newCompany.id },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error in company GET handler:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

// AUTHENTICATION / VERIFICATION HANDLER (POST)
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const companyId = body?.data?.companyId || body?.companyId;

    if (!companyId) {
      return NextResponse.json(
        { error: "Bad Request: companyId is missing" },
        { status: 400 }
      );
    }

    const cookieStore = await cookies();
    const token = cookieStore.get("company_token")?.value;

    if (!token) {
      return NextResponse.json(
        { error: "Unauthorized: No token found in cookies" },
        { status: 401 }
      );
    }

    const company = await prisma.company.findUnique({
      where: { id: companyId },
      select: { token: true },
    });

    if (!company) {
      return NextResponse.json(
        { error: "Not Found: Company does not exist" },
        { status: 404 }
      );
    }

    if (token === company.token) {
      return NextResponse.json(
        { message: "Approved" },
        { status: 200 }
      );
    } else {
      return NextResponse.json(
        { error: "Forbidden: Token mismatch" },
        { status: 403 }
      );
    }
  } catch (error) {
    console.error("Error in company authentication POST:", error);
    return NextResponse.json(
      { error: "Internal Server Error during authentication" },
      { status: 500 }
    );
  }
}

// UPDATE Company (PUT)
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, name, balance } = body;

    if (!id) {
      return NextResponse.json({ error: "Company ID is required" }, { status: 400 });
    }

    const updatedCompany = await prisma.company.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(balance !== undefined && { balance }),
      },
    });

    return NextResponse.json(
      { message: "Company updated successfully", updatedCompany },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error updating company:", error);
    return NextResponse.json(
      { error: "Internal Server Error: Failed to update company" },
      { status: 500 }
    );
  }
}

// DELETE Company (DELETE)
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Company ID is required" }, { status: 400 });
    }

    await prisma.company.delete({
      where: { id },
    });

    return NextResponse.json(
      { message: "Company deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting company:", error);
    return NextResponse.json(
      { error: "Internal Server Error: Failed to delete company" },
      { status: 500 }
    );
  }
}