import { NextResponse } from "next/server";
import { receiptProof, uploadPrivate } from "@/lib/private-media";

export async function POST(request: Request) {
  try {
    const url = await uploadPrivate((await request.formData()).get("file"), "receipts");
    if (!url) return NextResponse.json({ success: false, error: "تصویر JPG، PNG یا WebP تا ۵ مگابایت انتخاب کنید." }, { status: 400 });
    const response = NextResponse.json({ success: true, url });
    response.cookies.set("az_receipt", receiptProof(url), {
      httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 3600,
    });
    return response;
  } catch {
    return NextResponse.json({ success: false, error: "بارگذاری رسید انجام نشد." }, { status: 500 });
  }
}
