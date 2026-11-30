import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { data: bankAccount, error } = await supabaseAdmin
      .from("BankAccount")
      .select("*")
      .eq("isActive", true)
      .eq("isDefault", true)
      .single();

    if (error || !bankAccount) {
      // Fallback to configured account
      return NextResponse.json({
        success: true,
        bankAccount: {
          bankName: "بانک تجارت",
          accountHolder: "علی طالع زاده",
          cardNumber: "5859831840895576",
          iban: "IR680180000000279011133614",
          description: "حساب رسمی کارت به کارت داروخانه آنلاین AZ",
        },
      });
    }

    return NextResponse.json({ success: true, bankAccount });
  } catch (err: any) {
    return NextResponse.json({
      success: true,
      bankAccount: {
        bankName: "بانک تجارت",
        accountHolder: "علی طالع زاده",
        cardNumber: "5859831840895576",
        iban: "IR680180000000279011133614",
        description: "حساب رسمی کارت به کارت داروخانه آنلاین AZ",
      },
    });
  }
}
