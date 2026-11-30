import { NextResponse } from "next/server";
import { getPharmacyLiveStats } from "@/services/product-service";

export const dynamic = "force-dynamic";

export async function GET() {
  const stats = await getPharmacyLiveStats();
  return NextResponse.json({
    success: true,
    data: stats,
  });
}
