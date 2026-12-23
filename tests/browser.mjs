import assert from "node:assert/strict";
import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { setTimeout as delay } from "node:timers/promises";
import { chromium } from "playwright-core";

// Use a local PostgREST fixture. Never send test users to the configured project.
let user, session;
const fixture = createServer(async (req,res) => {
  const table = new URL(req.url,"http://localhost").pathname.split("/").pop();
  let body = "";
  for await (const chunk of req) body += chunk;
  const row = body ? JSON.parse(body) : null;
  let result = [];
  if (table === "User") {
    if (row) user = row;
    result = row || (user ? [user] : []);
  } else if (table === "Session") {
    if (row) session = row;
    result = session ? [{...session,user}] : [];
  } else if (table === "Product") {
    result = [{id:"test-product",name:"Test Vitamin",slug:"test-vitamin",price:125,
      inventory:[{quantity:4,batchNumber:"A",expiryDate:"2099-01-01"}],images:[{imageUrl:"/br_logo.png"}]}];
  }
  res.setHeader("Content-Type","application/json");
  res.end(JSON.stringify(result));
});
fixture.listen(0,"127.0.0.1");
await once(fixture,"listening");
const local = "http://127.0.0.1:" + fixture.address().port;
const server = spawn(process.execPath,["--import","./tests/fixture-fetch.mjs","node_modules/next/dist/bin/next","start","-H","127.0.0.1","-p","0"],{
  env:{...process.env,NEXT_PUBLIC_SUPABASE_URL:local,SUPABASE_SERVICE_ROLE_KEY:"test",
    DATABASE_URL:"postgresql://test:test@127.0.0.1:1/test",TELEGRAM_BOT_TOKEN:"",
    CLOUDFLARE_R2_ACCESS_KEY_ID:"",CLOUDFLARE_R2_SECRET_ACCESS_KEY:""},
  windowsHide:true,stdio:["ignore","pipe","inherit"],
});
let baseURL, browser;
server.stdout.on("data",chunk => { baseURL ||= String(chunk).match(/http:\/\/127\.0\.0\.1:\d+/)?.[0]; });
try {
  for(let i=0; i<100 && !baseURL; i++) await delay(100);
  assert.ok(baseURL,"Local Next server failed to start");
  browser = await chromium.launch({channel:"chrome",headless:true});
  for (const width of [390,1440]) {
    const page = await browser.newPage({baseURL,viewport:{width,height:900}});
    page.setDefaultTimeout(10000);
    await page.route("**/*",route => route.request().url().startsWith(baseURL+"/") ? route.continue() : route.abort());
    const errors = [];
    page.on("pageerror",error => errors.push(error.message));
    await page.goto("/");
    await page.getByText("Test Vitamin",{exact:true}).first().waitFor();
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),"horizontal overflow "+width);
    await page.getByText("افزودن",{exact:true}).first().click();
    await page.waitForFunction(() => JSON.parse(localStorage.getItem("az-pharmacy-cart"))?.state.items[0]?.quantity === 1);
    const cart = await page.evaluate(() => JSON.parse(localStorage.getItem("az-pharmacy-cart")).state.items);
    assert.equal(cart[0].productId,"test-product");
    assert.equal(cart[0].price,125000);
    await page.goto("/login");
    await page.locator("form").waitFor();
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    if (width === 390) {
      await page.locator('button[type="button"]').filter({hasText:/عضویت/}).first().click();
      await page.locator("form input").nth(5).waitFor();
    }
    const values = width === 390 ? ["Test","Customer","buyer@example.org","09123456789","LocalTest123","LocalTest123"] : ["buyer@example.org","LocalTest123"];
    for(const [i,value] of values.entries()) await page.locator("form input").nth(i).fill(value);
    await page.locator('form button[type="submit"]').click();
    await page.waitForURL("**/profile");
    await page.waitForLoadState("networkidle");
    assert.equal(new URL(page.url()).pathname,"/profile");
    assert.deepEqual(errors,[]);
    console.log("Passed storefront and "+(width===390?"registration":"login")+" at "+width+"px");
    await page.close();
  }
  for(const [path,status,method="GET"] of [
    ["/api/media/receipts/test.jpg",404],["/api/media/prescriptions/test.jpg",404],
    ["/api/user/orders",401],["/api/telegram/test",405],["/api/telegram/test",403,"POST"],
    ["/api/orders",400,"POST"],
  ]) assert.equal((await fetch(baseURL+path,{method})).status,status,path);
  console.log("Passed anonymous access and checkout validation checks");
} finally {
  await browser?.close();
  server.kill();
  fixture.close();
}
