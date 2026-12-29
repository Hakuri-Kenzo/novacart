import { expect, test } from "@playwright/test";
import { checkPages, watchErrors } from "./helpers";

test("pages fit the screen and links work", async ({ page, baseURL }) => {
  const done = watchErrors(page);
  await checkPages(page, ["/", "/shop/", "/product/alder-sofa/", "/cart/", "/checkout/", "/orders/", "/wishlist/", "/admin/"], baseURL!);
  done();
});

test("search, category, stock and sort filters work together", async ({ page }) => {
  await page.goto("/shop/");
  await page.getByRole("button", { name: "Table", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Evening Candle" })).toBeVisible();
  await page.getByLabel("In stock").click();
  await expect(page.getByLabel("In stock")).toBeChecked();
  await expect(page.getByRole("heading", { name: "Evening Candle" })).toBeHidden();
  await page.getByLabel("Sort").selectOption("price-high");
  await expect(page.getByRole("heading", { level: 3 }).first()).toHaveText("Trail Bottle");
  await page.goto("/shop/?q=zzz");
  await page.getByRole("button", { name: "Clear search and filters" }).click();
  await expect(page.getByText("18 products")).toBeVisible();
});

test("stock limits, checkout, history and restocking", async ({ page }) => {
  await page.goto("/product/ridge-modular/");
  await page.getByRole("button", { name: "One more" }).click();
  await expect(page.getByRole("button", { name: "One more" })).toBeDisabled();
  await page.getByRole("button", { name: "Add to bag" }).click();
  await expect(page.getByRole("button", { name: "All in your bag" })).toBeDisabled();

  await page.goto("/checkout/");
  await page.getByRole("button", { name: /Place order/ }).click();
  await expect(page.getByText("Enter your street and number.")).toBeVisible();
  await page.getByLabel("Email").fill("test@example.com");
  await page.getByLabel("Full name").fill("Tess Turner");
  await page.getByLabel("Address").fill("1 Test Street");
  await page.getByLabel("Town or city").fill("Kathmandu");
  await page.getByLabel("Postcode").fill("44600");
  await page.getByLabel("Country").fill("Nepal");
  await page.getByLabel("Demo card, declined").check();
  await page.getByRole("button", { name: /Place order/ }).click();
  await expect(page.getByText("The demo card was declined")).toBeVisible();
  await page.getByLabel("Demo card, approved").check();
  await page.getByRole("button", { name: /Place order, \$3,780/ }).click();
  await expect(page.getByRole("heading", { name: "Order NC-1049 is placed" })).toBeVisible();

  await page.goto("/product/ridge-modular/");
  await expect(page.getByText("Sold out.")).toBeVisible();
  await page.goto("/admin/");
  await page.getByRole("tab", { name: /Orders/ }).click();
  await page.getByLabel("Status of order NC-1049").selectOption("Cancelled");
  await page.getByRole("button", { name: "Cancel order" }).click();
  await expect(page.getByLabel("Status of order NC-1049")).toBeDisabled();
  await page.goto("/orders/");
  await expect(page.getByText("Cancelled")).toBeVisible();
  await page.goto("/product/ridge-modular/");
  await expect(page.getByText("Only 2 left")).toBeVisible();
});

test("the bag drawer changes quantities and removes items", async ({ page }) => {
  await page.goto("/shop/");
  await page.getByRole("button", { name: "Add Studio Mug to bag" }).click();
  await page.getByRole("button", { name: /Open bag: 1/ }).click();
  const bag = page.getByRole("dialog", { name: "Your bag" });
  await bag.getByRole("button", { name: "One more" }).click();
  await expect(bag.getByText("$48")).toBeVisible();
  await bag.getByRole("button", { name: "Remove Studio Mug" }).click();
  await expect(bag.getByRole("heading", { name: "Your bag is empty" })).toBeVisible();
});

test("the wishlist persists", async ({ page }) => {
  await page.goto("/product/hour-watch/");
  await page.getByRole("button", { name: "Save Hour Watch to wishlist" }).first().click();
  await page.goto("/wishlist/");
  await expect(page.getByRole("heading", { name: "Hour Watch" })).toBeVisible();
});

test("staff can restock, add, hide and delete products", async ({ page }) => {
  await page.goto("/admin/");
  await page.getByRole("tab", { name: /Inventory/ }).click();
  await page.getByLabel("Stock of Evening Candle").fill("30");
  await page.getByLabel("Stock of Evening Candle").press("Enter");
  await expect(page.getByText("Evening Candle stock set to 30")).toBeVisible();
  await page.getByRole("tab", { name: "Products" }).click();
  await page.getByRole("button", { name: "Add product" }).click();
  await page.getByLabel("Name").fill("Test Stool");
  await page.getByLabel("Price in USD").fill("49.50");
  await page.getByLabel("In stock").fill("3");
  await page.getByLabel("Photo link").fill("https://images.unsplash.com/photo-1581539250439-c96689b516dd?w=900");
  await page.getByLabel("Short description").fill("A stool for testing.");
  await page.getByRole("button", { name: "Add to shop" }).click();
  await expect(page.getByText("$49.50")).toBeVisible();
  await page.goto("/shop/?q=test%20stool");
  await page.getByRole("link", { name: "Test Stool" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Test Stool" })).toBeVisible();
  await page.goto("/admin/");
  await page.getByRole("tab", { name: "Products" }).click();
  await page.getByRole("button", { name: "Delete Test Stool" }).click();
  await page.getByRole("button", { name: "Delete product" }).click();
  await expect(page.getByRole("button", { name: "Edit Test Stool" })).toBeHidden();
});

test("the homepage button stays inside its panel at every width", async ({ page }) => {
  for (const [width, height] of [[1024, 700], [1360, 850], [1920, 1080]]) {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    const button = (await page.getByRole("link", { name: "Shop everything" }).boundingBox())!;
    const next = (await page.getByRole("heading", { name: "Pick an aisle" }).boundingBox())!;
    const panel = (await page.locator("h1").locator("..").boundingBox())!;
    expect(button.y + button.height).toBeLessThanOrEqual(panel.y + panel.height);
    expect(button.y + button.height).toBeLessThan(next.y);
  }
});
