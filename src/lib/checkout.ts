import { toman } from "./pricing";
import { Prisma } from "@prisma/client";
import { z } from "zod";

export const checkout = z.object({
  customerName: z.string().trim().min(1).max(150),
  phone: z.string().trim().regex(/^[+0-9۰-۹٠-٩ ()-]{7,24}$/),
  address: z.string().trim().min(3).max(800),
  email: z.email().max(254).optional(),
  receiptUrl: z.string().regex(/^\/api\/media\/receipts\/[a-f0-9-]{36}\.bin$/),
  total: z.number().positive(),
  items: z.array(z.object({
    productId: z.string().trim().min(1).max(128),
    quantity: z.number().int().min(1).max(1000),
  })).min(1).max(100),
}).refine(({items}) => new Set(items.map(i => i.productId)).size === items.length);

export function guest() {
  return {
    email: crypto.randomUUID() + "@guest.invalid",
    firstName: "مهمان", lastName: "آنلاین", password: crypto.randomUUID(),
    isActive: false,
  };
}

export class CheckoutConflict extends Error {}

export async function placeOrder(tx: Prisma.TransactionClient, input: z.infer<typeof checkout>, userId?: string) {
  const id = crypto.randomUUID();
  const orderNumber = "AZ-" + id;
  const now = new Date();
  const items: Prisma.OrderItemCreateManyOrderInput[] = [];
  let subtotal = 0, total = 0;
  // Consistent lock order across carts. An unsuccessful reservation rolls back the transaction.
  for (const line of [...input.items].sort((a,b) => a.productId.localeCompare(b.productId))) {
    const product = await tx.product.findFirst({
      where: { id: line.productId, status: "PUBLISHED" },
      select: {
        price: true, discountPrice: true,
        inventory: {
          where: { quantity: { gt: 0 }, expiryDate: { gt: now } },
          orderBy: [{ expiryDate: "asc" }, { id: "asc" }],
        },
      },
    });
    if (!product) throw new CheckoutConflict();
    const price = toman(Number(product.price));
    const unitPrice = product.discountPrice == null ? price : toman(Number(product.discountPrice));
    if (!(unitPrice > 0 && unitPrice <= price)) throw new CheckoutConflict();
    subtotal += price * line.quantity;
    total += unitPrice * line.quantity;
    let remaining = line.quantity;
    for (const batch of product.inventory) {
      const quantity = Math.min(remaining, batch.quantity);
      const result = await tx.inventory.updateMany({
        where: { id: batch.id, quantity: { gte: quantity }, expiryDate: { gt: now } },
        data: { quantity: { decrement: quantity } },
      });
      if (result.count !== 1) throw new CheckoutConflict();
      await tx.inventoryMovement.create({
        data: { inventoryId: batch.id, type: "SALE", quantity, referenceId: id },
      });
      items.push({ productId: line.productId, batchNumber: batch.batchNumber,
        quantity, unitPrice, totalPrice: unitPrice * quantity });
      remaining -= quantity;
      if (!remaining) break;
    }
    if (remaining) throw new CheckoutConflict();
  }
  if (total !== input.total || subtotal >= 1e10) throw new CheckoutConflict();
  if (await tx.order.findFirst({ where: { receiptUrl: input.receiptUrl }, select: { id: true } }))
    throw new CheckoutConflict();
  return tx.order.create({
    data: {
      id, orderNumber, subtotal, total, discount: subtotal - total,
      user: userId ? { connect: { id: userId } } : { create: guest() },
      customerName: input.customerName, customerPhone: input.phone,
      customerEmail: input.email, deliveryAddress: input.address,
      receiptUrl: input.receiptUrl, paymentStatus: "PENDING", status: "PENDING",
      items: { createMany: { data: items } },
    },
    select: { id: true, orderNumber: true, total: true },
  });
}
