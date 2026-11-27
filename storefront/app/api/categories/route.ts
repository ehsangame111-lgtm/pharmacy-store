import { NextResponse } from "next/server";
import { getCategories } from "@/services/product-service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const categories = await getCategories();
    return NextResponse.json({
      success: true,
      data: categories,
    });
  } catch (error) {
    console.error("API Error fetching categories:", error);
    return NextResponse.json(
      { success: false, error: "خطا در بازیابی دسته‌بندی‌ها" },
      { status: 500 }
    );
  }
}
