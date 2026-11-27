import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { data: accounts, error } = await supabaseAdmin
      .from("BankAccount")
      .select("*")
      .order("isDefault", { ascending: false });

    return NextResponse.json({ success: true, accounts: accounts || [] });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "خطا در دریافت اطلاعات بانکی" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, bankName, accountHolder, cardNumber, iban, isActive } = body;

    if (!bankName || !accountHolder || !cardNumber) {
      return NextResponse.json(
        { success: false, error: "نام بانک، نام صاحب حساب و شماره کارت الزامی است." },
        { status: 400 }
      );
    }

    let result;
    if (id) {
      const { data, error } = await supabaseAdmin
        .from("BankAccount")
        .update({
          bankName,
          accountHolder,
          cardNumber,
          iban,
          isActive: isActive ?? true,
          updatedAt: new Date().toISOString(),
        })
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      result = data;
    } else {
      const { data: existing } = await supabaseAdmin
        .from("BankAccount")
        .select("id")
        .limit(1)
        .maybeSingle();

      if (existing?.id) {
        const { data, error } = await supabaseAdmin
          .from("BankAccount")
          .update({
            bankName,
            accountHolder,
            cardNumber,
            iban,
            isActive: isActive ?? true,
            updatedAt: new Date().toISOString(),
          })
          .eq("id", existing.id)
          .select()
          .single();

        if (error) throw error;
        result = data;
      } else {
        const { data, error } = await supabaseAdmin
          .from("BankAccount")
          .insert({
            id: crypto.randomUUID(),
            bankName,
            accountHolder,
            cardNumber,
            iban,
            isActive: isActive ?? true,
            isDefault: true,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          })
          .select()
          .single();

        if (error) throw error;
        result = data;
      }
    }

    return NextResponse.json({ success: true, bankAccount: result });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "خطا در ذخیره اطلاعات بانکی" },
      { status: 500 }
    );
  }
}
