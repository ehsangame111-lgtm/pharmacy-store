import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

/**
 * GET: Retrieve all saved addresses for the logged-in user
 */
export async function GET() {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json(
        { success: false, error: "جهت مشاهده آدرس‌ها ابتدا وارد حساب شوید." },
        { status: 401 }
      );
    }

    const { data: addresses, error } = await supabaseAdmin
      .from("Address")
      .select("*")
      .eq("userId", sessionUser.id)
      .order("isDefault", { ascending: false })
      .order("createdAt", { ascending: false });

    if (error) {
      console.error("Fetch addresses error:", error);
      return NextResponse.json(
        { success: false, error: "خطا در دریافت لیست آدرس‌ها." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      addresses: addresses || [],
    });
  } catch (error: any) {
    console.error("Addresses GET error:", error);
    return NextResponse.json(
      { success: false, error: "خطای ناشناخته سرور." },
      { status: 500 }
    );
  }
}

/**
 * POST: Create a new address for the logged-in user
 */
export async function POST(request: NextRequest) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json(
        { success: false, error: "لطفاً ابتدا وارد حساب کاربری خود شوید." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const {
      fullName,
      phone,
      district,
      neighborhood,
      street,
      alley,
      plaque,
      unit,
      floor,
      postalCode,
      isDefault,
      formattedAddress,
    } = body;

    if (!fullName || !phone || !street || !plaque) {
      return NextResponse.json(
        { success: false, error: "لطفاً تمامی فیلدهای الزامی (نام تحویل‌گیرنده، شماره تماس، خیابان و پلاک) را تکمیل نمایید." },
        { status: 400 }
      );
    }

    // Construct high-precision Tehran address string
    let constructedAddress = formattedAddress;
    if (!constructedAddress) {
      const parts: string[] = ["تهران"];
      if (district) parts.push(district);
      if (neighborhood) parts.push(`محله ${neighborhood}`);
      if (street) parts.push(street);
      if (alley) parts.push(alley);
      if (plaque) parts.push(`پلاک ${plaque}`);
      if (floor) parts.push(`طبقه ${floor}`);
      if (unit) parts.push(`واحد ${unit}`);
      constructedAddress = parts.join("، ");
    }

    // If this address is set as default, unset other defaults
    if (isDefault) {
      await supabaseAdmin
        .from("Address")
        .update({ isDefault: false })
        .eq("userId", sessionUser.id);
    }

    const newId = crypto.randomUUID();
    const nowIso = new Date().toISOString();

    const { data: newAddress, error: insertErr } = await supabaseAdmin
      .from("Address")
      .insert({
        id: newId,
        userId: sessionUser.id,
        fullName: String(fullName).trim(),
        phone: String(phone).trim(),
        country: "ایران",
        city: "تهران",
        address: constructedAddress,
        postalCode: postalCode ? String(postalCode).trim() : null,
        isDefault: Boolean(isDefault),
        createdAt: nowIso,
      })
      .select()
      .single();

    if (insertErr || !newAddress) {
      console.error("Address insert error:", insertErr);
      return NextResponse.json(
        { success: false, error: "خطا در ثبت آدرس در پایگاه داده." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "آدرس تحویل در تهران با موفقیت ذخیره شد.",
      address: newAddress,
    });
  } catch (error: any) {
    console.error("Address POST error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "خطا در برقراری ارتباط." },
      { status: 500 }
    );
  }
}

/**
 * PUT: Update an existing address or set as default
 */
export async function PUT(request: NextRequest) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json(
        { success: false, error: "عدم احراز هویت." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { id, isDefault, fullName, phone, address, postalCode } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, error: "شناسه آدرس ارسال نشده است." },
        { status: 400 }
      );
    }

    if (isDefault) {
      await supabaseAdmin
        .from("Address")
        .update({ isDefault: false })
        .eq("userId", sessionUser.id);
    }

    const updates: any = {};
    if (isDefault !== undefined) updates.isDefault = Boolean(isDefault);
    if (fullName) updates.fullName = String(fullName).trim();
    if (phone) updates.phone = String(phone).trim();
    if (address) updates.address = String(address).trim();
    if (postalCode !== undefined) updates.postalCode = postalCode ? String(postalCode).trim() : null;

    const { data: updated, error } = await supabaseAdmin
      .from("Address")
      .update(updates)
      .eq("id", id)
      .eq("userId", sessionUser.id)
      .select()
      .single();

    if (error || !updated) {
      return NextResponse.json(
        { success: false, error: "خطا در به‌روزرسانی آدرس." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "آدرس با موفقیت به‌روزرسانی شد.",
      address: updated,
    });
  } catch (error: any) {
    console.error("Address PUT error:", error);
    return NextResponse.json(
      { success: false, error: "خطا در ویرایش آدرس." },
      { status: 500 }
    );
  }
}

/**
 * DELETE: Delete an address
 */
export async function DELETE(request: NextRequest) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) {
      return NextResponse.json(
        { success: false, error: "عدم احراز هویت." },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, error: "شناسه آدرس نامعتبر است." },
        { status: 400 }
      );
    }

    const { error } = await supabaseAdmin
      .from("Address")
      .delete()
      .eq("id", id)
      .eq("userId", sessionUser.id);

    if (error) {
      return NextResponse.json(
        { success: false, error: "خطا در حذف آدرس." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "آدرس مورد نظر با موفقیت حذف گردید.",
    });
  } catch (error: any) {
    console.error("Address DELETE error:", error);
    return NextResponse.json(
      { success: false, error: "خطا در حذف آدرس." },
      { status: 500 }
    );
  }
}
