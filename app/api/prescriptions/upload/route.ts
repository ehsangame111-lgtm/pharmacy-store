import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { guest } from "@/lib/checkout";
import { uploadPrivate } from "@/lib/private-media";
import { notify } from "@/lib/telegram";

export async function POST(request: Request) {
  try {
    const form = await request.formData();
    const phone = form.get("phone");
    if (typeof phone !== "string" || !/^[+0-9۰-۹٠-٩ ()-]{7,24}$/.test(phone))
      return Response.json({ success: false, error: "شماره تماس معتبر وارد کنید." }, { status: 400 });
    const user = await getSessionUser();
    const imageUrl = await uploadPrivate(form.get("file"), "prescriptions");
    if (!imageUrl) return Response.json({ success: false, error: "تصویر JPG، PNG یا WebP تا ۵ مگابایت انتخاب کنید." }, { status: 400 });
    const rx = await prisma.prescription.create({
      data: { imageUrl, patientPhone: phone,
        user: user ? { connect: { id: user.id } } : { create: guest() } },
      select: { id: true },
    });
    const notified = await notify("نسخه", rx.id);
    return Response.json({ success: true, notified, prescriptionId: rx.id });
  } catch {
    return Response.json({ success: false, error: "ثبت نسخه انجام نشد." }, { status: 500 });
  }
}
