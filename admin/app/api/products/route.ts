import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";
    const categoryId = searchParams.get("categoryId") || "";

    let query = supabaseAdmin
      .from("Product")
      .select(`
        *,
        category:Category(id, name, slug),
        brand:Brand(id, name, slug),
        images:ProductImage(id, imageUrl, isPrimary),
        inventory:Inventory(id, batchNumber, quantity, expiryDate, warehouseLocation)
      `)
      .order("createdAt", { ascending: false });

    if (search) {
      query = query.or(`name.ilike.%${search}%,sku.ilike.%${search}%`);
    }
    if (categoryId && categoryId !== "all") {
      query = query.eq("categoryId", categoryId);
    }

    const { data: products, error } = await query;
    if (error) throw error;

    return NextResponse.json({ success: true, products });
  } catch (error: any) {
    console.error("Error fetching products:", error);
    return NextResponse.json(
      { success: false, error: error.message || "خطا در دریافت لیست داروها" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      name,
      slug,
      sku,
      description,
      dosageInstructions,
      storageConditions,
      price,
      costPrice,
      discountPrice,
      brandId,
      categoryId,
      requiresPrescription,
      imageUrl,
      batchNumber,
      quantity,
      expiryDate,
      warehouseLocation,
    } = body;

    if (!name || !price || !categoryId) {
      return NextResponse.json(
        { success: false, error: "نام دارو، قیمت و دسته‌بندی الزامی هستند." },
        { status: 400 }
      );
    }

    const generatedSlug =
      slug ||
      name
        .toLowerCase()
        .replace(/[^a-z0-9\u0600-\u06FF]+/g, "-")
        .replace(/(^-|-$)/g, "") +
        "-" +
        Date.now().toString(36);

    const generatedSku = sku || `AZ-${Date.now().toString().slice(-6)}`;
    const productId = crypto.randomUUID();

    // 1. Insert Product
    const { data: newProduct, error: prodErr } = await supabaseAdmin
      .from("Product")
      .insert({
        id: productId,
        name,
        slug: generatedSlug,
        sku: generatedSku,
        description: description || null,
        dosageInstructions: dosageInstructions || null,
        storageConditions: storageConditions || null,
        price: Number(price),
        costPrice: costPrice ? Number(costPrice) : null,
        discountPrice: discountPrice ? Number(discountPrice) : null,
        brandId: brandId && brandId !== "none" ? brandId : null,
        categoryId,
        requiresPrescription: Boolean(requiresPrescription),
        status: "PUBLISHED",
        isFeatured: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      })
      .select()
      .single();

    if (prodErr) throw prodErr;

    // 2. Insert Image if provided
    if (imageUrl && newProduct) {
      await supabaseAdmin.from("ProductImage").insert({
        id: crypto.randomUUID(),
        productId: newProduct.id,
        imageUrl,
        isPrimary: true,
        sortOrder: 0,
      });
    }

    // 3. Insert Inventory if batch provided
    if (batchNumber && newProduct) {
      await supabaseAdmin.from("Inventory").insert({
        id: crypto.randomUUID(),
        productId: newProduct.id,
        batchNumber: batchNumber || "BTH-2026-INIT",
        quantity: Number(quantity) || 10,
        expiryDate: expiryDate ? new Date(expiryDate).toISOString() : new Date("2028-01-01").toISOString(),
        purchasePrice: costPrice ? Number(costPrice) : Number(price),
        warehouseLocation: warehouseLocation || "قفسه اصلی انبار A",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    }

    return NextResponse.json({ success: true, product: newProduct });
  } catch (error: any) {
    console.error("Error creating product:", error);
    return NextResponse.json(
      { success: false, error: error.message || "خطا در ثبت داروی جدید" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, error: "شناسه دارو ارسال نشده است." },
        { status: 400 }
      );
    }

    // Delete related rows first
    await supabaseAdmin.from("InventoryMovement").delete().eq("inventory.productId", id);
    await supabaseAdmin.from("Inventory").delete().eq("productId", id);
    await supabaseAdmin.from("ProductImage").delete().eq("productId", id);
    const { error } = await supabaseAdmin.from("Product").delete().eq("id", id);
    if (error) throw error;

    return NextResponse.json({ success: true, message: "دارو با موفقیت حذف شد." });
  } catch (error: any) {
    console.error("Error deleting product:", error);
    return NextResponse.json(
      { success: false, error: error.message || "خطا در حذف دارو" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      id,
      name,
      slug,
      sku,
      description,
      dosageInstructions,
      storageConditions,
      price,
      costPrice,
      discountPrice,
      brandId,
      categoryId,
      requiresPrescription,
      imageUrl,
      batchNumber,
      quantity,
      expiryDate,
      warehouseLocation,
    } = body;

    if (!id || !name || !price || !categoryId) {
      return NextResponse.json(
        { success: false, error: "شناسه دارو، نام، قیمت و دسته‌بندی الزامی هستند." },
        { status: 400 }
      );
    }

    const updates: any = {
      name,
      price: Number(price),
      costPrice: costPrice !== undefined && costPrice !== null && costPrice !== "" ? Number(costPrice) : null,
      discountPrice: discountPrice !== undefined && discountPrice !== null && discountPrice !== "" ? Number(discountPrice) : null,
      categoryId,
      brandId: brandId && brandId !== "none" ? brandId : null,
      requiresPrescription: Boolean(requiresPrescription),
      description: description || null,
      dosageInstructions: dosageInstructions || null,
      storageConditions: storageConditions || null,
      updatedAt: new Date().toISOString(),
    };
    if (slug) updates.slug = slug;
    if (sku) updates.sku = sku;

    // 1. Update Product
    const { data: updatedProduct, error: prodErr } = await supabaseAdmin
      .from("Product")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (prodErr) throw prodErr;

    // 2. Update or insert Image if provided
    if (imageUrl) {
      const { data: existingImgs } = await supabaseAdmin
        .from("ProductImage")
        .select("id")
        .eq("productId", id)
        .limit(1);

      if (existingImgs && existingImgs.length > 0) {
        await supabaseAdmin
          .from("ProductImage")
          .update({ imageUrl })
          .eq("id", existingImgs[0].id);
      } else {
        await supabaseAdmin.from("ProductImage").insert({
          id: crypto.randomUUID(),
          productId: id,
          imageUrl,
          isPrimary: true,
          sortOrder: 0,
        });
      }
    }

    // 3. Update or insert Inventory Batch if quantity or batch provided
    if (quantity !== undefined || batchNumber) {
      const { data: existingInv } = await supabaseAdmin
        .from("Inventory")
        .select("id")
        .eq("productId", id)
        .limit(1);

      const invUpdates: any = {
        updatedAt: new Date().toISOString(),
      };
      if (quantity !== undefined && quantity !== "") invUpdates.quantity = Number(quantity);
      if (batchNumber) invUpdates.batchNumber = batchNumber;
      if (expiryDate) invUpdates.expiryDate = new Date(expiryDate).toISOString();
      if (warehouseLocation) invUpdates.warehouseLocation = warehouseLocation;

      if (existingInv && existingInv.length > 0) {
        await supabaseAdmin
          .from("Inventory")
          .update(invUpdates)
          .eq("id", existingInv[0].id);
      } else {
        await supabaseAdmin.from("Inventory").insert({
          id: crypto.randomUUID(),
          productId: id,
          batchNumber: batchNumber || "BTH-2026-INIT",
          quantity: Number(quantity) || 10,
          expiryDate: expiryDate ? new Date(expiryDate).toISOString() : new Date("2028-01-01").toISOString(),
          purchasePrice: costPrice ? Number(costPrice) : Number(price),
          warehouseLocation: warehouseLocation || "قفسه اصلی انبار A",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
      }
    }

    return NextResponse.json({ success: true, product: updatedProduct });
  } catch (error: any) {
    console.error("Error updating product:", error);
    return NextResponse.json(
      { success: false, error: error.message || "خطا در ویرایش دارو" },
      { status: 500 }
    );
  }
}
