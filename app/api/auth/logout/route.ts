import { NextResponse } from "next/server";
import { destroySession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    await destroySession();
    return NextResponse.json({
      success: true,
      message: "خروج از حساب کاربری با موفقیت انجام شد.",
    });
  } catch (error: any) {
    console.error("Logout API error:", error);
    return NextResponse.json(
      { success: false, error: "خطا در خروج از حساب کاربری." },
      { status: 500 }
    );
  }
}
