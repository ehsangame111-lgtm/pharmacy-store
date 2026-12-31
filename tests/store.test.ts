import test from "node:test";
import assert from "node:assert/strict";
import type { Prisma } from "@prisma/client";
import { NextRequest } from "next/server";
import { checkout, CheckoutConflict, placeOrder } from "../src/lib/checkout";
import { seal, open, ownsReceipt, receiptProof, uploadPrivate } from "../src/lib/private-media";
import { notify } from "../src/lib/telegram";

const input = {
  customerName: "Test User", phone: "09123456789", address: "Test address",
  receiptUrl: "/api/media/receipts/" + crypto.randomUUID() + ".bin",
  items: [{ productId: "a", quantity: 3 }], total: 30000,
};

function database(stock = 2, updated = 1, duplicate = false) {
  const calls: number[] = [];
  const tx = {
    product: { findFirst: async () => ({ price: 12, discountPrice: 10, inventory: [
      { id: "1", batchNumber: "A", quantity: 1 },
      { id: "2", batchNumber: "B", quantity: stock },
    ] }) },
    inventory: { updateMany: async ({data}: {data: {quantity: {decrement: number}}}) => {
      calls.push(data.quantity.decrement);
      return { count: updated };
    } },
    inventoryMovement: { create: async () => ({}) },
    order: {
      findFirst: async () => duplicate ? { id: "already-used" } : null,
      create: async ({data}: {data: Prisma.OrderCreateInput}) => data,
    },
  } as unknown as Prisma.TransactionClient;
  return { tx, calls };
}

test("cart validation rejects duplicate products and invalid quantities", () => {
  for (const quantity of [-1, 0, 1.5, 1001, "1"]) {
    assert.equal(checkout.safeParse({...input, items:[{productId:"a",quantity}]}).success, false);
  }
  assert.equal(checkout.safeParse({...input, items:input.items.concat(input.items)}).success, false);
  assert.equal(checkout.safeParse({...input, receiptUrl:"https://example.org"}).success, false);
});

test("server prices, pending payment, isolated guest and split inventory", async () => {
  const {tx,calls} = database();
  const data = await placeOrder(tx, checkout.parse({...input, discount: 9999,
    items:[{...input.items[0], price:1}]})) as unknown as Prisma.OrderCreateInput;
  assert.equal(data.total, 30000);
  assert.equal(data.discount, 6000);
  assert.equal(data.paymentStatus, "PENDING");
  assert.equal(data.user.create?.isActive, false);
  assert.equal(data.user.create?.phone, undefined);
  assert.deepEqual(calls, [1,2]);
  assert.equal((data.items?.createMany?.data as unknown[]).length, 2);
});

test("session owner is used independently of supplied phone", async () => {
  const data = await placeOrder(database().tx, input, "customer") as unknown as Prisma.OrderCreateInput;
  assert.deepEqual(data.user.connect, {id:"customer"});
});

test("rejects price mismatch, insufficient stock, concurrent sale and reused receipt", async () => {
  await assert.rejects(placeOrder(database().tx, {...input,total:1}), CheckoutConflict);
  for (const db of [database(1), database(2,0), database(2,1,true)]) {
    await assert.rejects(placeOrder(db.tx,input), CheckoutConflict);
  }
});

test("order write failures propagate to the transaction boundary", async () => {
  const {tx} = database();
  Object.assign(tx.order,{create:async () => { throw new Error("item insert"); }});
  await assert.rejects(placeOrder(tx,input), /item insert/);
});

test("private files require the original path and intact contents", () => {
  process.env.PRIVATE_MEDIA_SECRET = "test-only-secret".repeat(3);
  const bytes = Buffer.from("test");
  const encoded = seal(bytes,"a");
  assert.deepEqual(open(encoded,"a"),bytes);
  assert.throws(() => open(encoded,"b"));
  encoded[28] ^= 1;
  assert.throws(() => open(encoded,"a"));
});

test("receipt cookie is bound to the uploaded file", () => {
  const req = new NextRequest("https://example.org");
  assert.equal(ownsReceipt(req,input.receiptUrl),false);
  req.cookies.set("az_receipt",receiptProof(input.receiptUrl));
  assert.equal(ownsReceipt(req,input.receiptUrl),true);
  assert.equal(ownsReceipt(req,input.receiptUrl+"x"),false);
});

test("rejects invalid and oversized images before upload", async () => {
  for (const content of ["invalid", new Uint8Array(5242881)]) {
    assert.equal(await uploadPrivate(new File([content],"a.jpg",{type:"image/jpeg"}),"receipts"),null);
  }
});

test("Telegram stays offline with an invalid bot token", async t => {
  process.env.TELEGRAM_BOT_TOKEN = "test";
  delete process.env.TELEGRAM_CHAT_ID;
  const fetchMock = t.mock.method(globalThis,"fetch",async () => new Response());
  assert.equal(await notify("سفارش","test"),false);
  assert.equal(fetchMock.mock.callCount(),0);
});

test("Telegram stays offline when neither source provides a destination", async t => {
  process.env.TELEGRAM_BOT_TOKEN = "123456:example";
  delete process.env.TELEGRAM_CHAT_ID;
  delete process.env.NEXT_PUBLIC_SUPABASE_URL;
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  const fetchMock = t.mock.method(globalThis,"fetch",async () => new Response());
  assert.equal(await notify("سفارش","test"),false);
  assert.equal(fetchMock.mock.callCount(),0);
});
