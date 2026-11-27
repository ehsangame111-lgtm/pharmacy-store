import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { Prisma } from "@prisma/client";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search");
    const categoryId = searchParams.get("categoryId");
    const requiresPrescription = searchParams.get("prescription");

    const where: Prisma.ProductWhereInput = {
      status: "PUBLISHED",
    };

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
        { sku: { contains: search, mode: "insensitive" } },
      ];
    }

    if (categoryId) {
      where.categoryId = categoryId;
    }

    if (requiresPrescription !== null && requiresPrescription !== undefined) {
      where.requiresPrescription = requiresPrescription === "true";
    }

    const products = await prisma.product.findMany({
      where,
      include: {
        category: true,
        brand: true,
        images: {
          orderBy: { sortOrder: "asc" },
        },
        inventory: {
          orderBy: { expiryDate: "asc" }, // FEFO
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      count: products.length,
      data: products,
    });
  } catch (error) {
    console.error("API Error fetching products:", error);
    return NextResponse.json(
      {
        success: false,
        error: "خطا در دریافت لیست محصولات از پایگاه‌داده",
      },
      { status: 500 }
    );
  }
}
