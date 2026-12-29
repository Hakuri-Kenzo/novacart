import type { Category, Order, OrderStatus, Product } from "./types";

type Entry = [id: string, name: string, category: Category, dollars: number, was: number | null, image: string, stock: number, blurb: string, description: string, details: string[]];

const entries: Entry[] = [
  ["marigold-armchair", "Marigold Armchair", "Seating", 540, null, "1586023492125-27b2c045efd7", 9, "A compact armchair in saffron wool blend.", "Sits lower than it looks, with a sprung seat and arms at the right height for a book. The cover unzips for cleaning.", ["72 × 78 × 80 cm", "Wool blend cover, beech legs", "Holds up to 130 kg", "Arrives assembled"]],
  ["alder-sofa", "Alder Three-Seater", "Seating", 1480, 1690, "1555041469-a586c61ea9bc", 4, "Deep green velvet on tapered legs.", "A bench-seat sofa with two back cushions and a pair of bolsters. The velvet is rated for homes with pets and wipes clean with water.", ["214 × 90 × 82 cm", "Polyester velvet, ash legs", "Kiln-dried hardwood frame", "Fits through a 75 cm door"]],
  ["ridge-modular", "Ridge Modular Sofa", "Seating", 1890, null, "1578500494198-246f612d3b3d", 2, "Two tan units that join, split or grow.", "Each unit stands alone, so you can start with one seat and add more later. The suede-feel cover softens with use.", ["Two units, 95 cm wide each", "Microsuede cover", "Steel legs", "Connectors included"]],
  ["scoop-chair", "Scoop Dining Chair", "Seating", 95, null, "1592078615290-033ee584e267", 42, "A padded shell on a beech base.", "The seat pad is fixed so it never slides, and the shell flexes slightly when you lean back.", ["48 × 54 × 82 cm", "Recycled polypropylene, beech", "Holds up to 120 kg", "Four screws to assemble"]],
  ["perch-stool", "Perch Counter Stool", "Seating", 130, null, "1581539250439-c96689b516dd", 18, "Counter height, with a proper footrest.", "Made for kitchen counters from 88 to 94 cm. The steel ring takes shoes and scuffs without complaint.", ["Seat height 65 cm", "ABS shell, ash legs", "Powder-coated steel ring", "Holds up to 120 kg"]],
  ["foundry-lamp", "Foundry Floor Lamp", "Lighting", 160, null, "1507473885765-e6ed057f782c", 14, "A big steel shade that aims where you read.", "The head tilts through 180 degrees and stays put. The foot switch is on the cable, so there is nothing to reach for.", ["Height 170 cm", "Powder-coated steel", "E27 bulb, not included", "2.4 m cable"]],
  ["workshop-pendant", "Workshop Pendant", "Lighting", 88, 110, "1513506003901-1e6a229e2d15", 23, "A white enamel shade for over the table.", "Spun from one sheet of steel and enamelled inside and out, so it throws a clean pool of light without glare.", ["Diameter 36 cm", "Enamelled steel", "E27 bulb, not included", "Cable adjusts to 1.5 m"]],
  ["studio-mug", "Studio Mug", "Table", 18, null, "1514228742587-6b1558fcca3d", 120, "Rounded porcelain with room for your fingers.", "Holds a full cappuccino and keeps its heat. The handle fits three fingers comfortably.", ["340 ml", "Glazed porcelain", "Dishwasher and microwave safe"]],
  ["trail-bottle", "Trail Bottle", "Table", 32, null, "1602143407151-7111542de6e8", 64, "Matte green steel that keeps drinks cold all day.", "Double-walled steel with a screw lid that does not leak in a bag. The coating gives grip when your hands are wet.", ["500 ml", "18/8 stainless steel", "Cold for 24 hours, hot for 12", "Hand wash"]],
  ["evening-candle", "Evening Candle", "Table", 28, null, "1603006905003-be475563bc59", 0, "Cedar and orange peel in heavy glass.", "Poured in small batches from rapeseed and coconut wax. When it is finished, the glass goes in the dishwasher and back into use.", ["Burns for about 45 hours", "Rapeseed and coconut wax", "Cotton wick", "220 g"]],
  ["zebra-succulent", "Zebra Succulent", "Table", 16, null, "1485955900006-10f4d324d411", 31, "A haworthia that forgives you.", "Water it every two or three weeks and keep it out of strong sun. It comes in a glazed mint pot.", ["About 12 cm tall", "Glazed ceramic pot", "Bright, indirect light"]],
  ["orbit-headphones", "Orbit Headphones", "Audio", 210, 249, "1505740420928-5e560c06d30e", 26, "Wireless, folding and light enough to forget.", "Forty hours on a charge and ten minutes for five more. They fold flat into the case and also work with a cable.", ["Bluetooth 5.3 and 3.5 mm", "40-hour battery", "Weighs 218 g", "Replaceable ear pads"]],
  ["monitor-headphones", "Monitor Headphones", "Audio", 145, null, "1583394838336-acd977736f90", 17, "Wired, neutral and made for long sessions.", "A flat response for editing and mixing, with memory-foam pads that stay cool. Every part can be replaced with a screwdriver.", ["Closed back, 40 mm drivers", "3 m detachable cable", "Weighs 265 g"]],
  ["cast-headphones", "Cast Headphones", "Audio", 390, null, "1484704849700-f032a568e944", 5, "Machined aluminium and brown leather.", "The cups are turned from solid aluminium and the headband is one piece of vegetable-tanned leather that darkens with age.", ["Closed back, 40 mm drivers", "Aluminium and leather", "1.2 m woven cable", "Hard case included"]],
  ["plain-watch", "Plain Smartwatch", "Carry", 185, null, "1523275335684-37898b6baf30", 22, "Steps, sleep and messages, minus the clutter.", "A round screen that stays dark until you raise your wrist. Notifications are off by default, and you choose what gets through.", ["38 mm case", "Seven-day battery", "Water resistant to 50 m", "iOS and Android"]],
  ["hour-watch", "Hour Watch", "Carry", 160, null, "1524592094714-0f0654e20314", 11, "Three hands, twelve marks and a taupe strap.", "A thin quartz watch with a rose-tone case. The strap changes without tools.", ["36 mm case, 7 mm thick", "Japanese quartz movement", "Leather strap", "Water resistant to 30 m"]],
  ["day-pack", "Day Pack", "Carry", 120, null, "1553062407-98eeb64c6a62", 38, "A navy pack that opens flat like a suitcase.", "The main compartment unzips on three sides, and the laptop sleeve sits against your back with its own zip.", ["22 litres", "Recycled canvas", "Fits a 16-inch laptop", "Weighs 890 g"]],
  ["fold-wallet", "Fold Wallet", "Carry", 58, null, "1627123424574-724758594e93", 6, "Waxed brown leather that shows its life.", "Six card slots and a full-length note pocket. The leather is waxed by hand and picks up marks that make it yours.", ["11 × 9 cm folded", "Full-grain leather", "Holds up to 10 cards"]],
];

export const seedProducts: Product[] = entries.map(([id, name, category, dollars, was, image, stock, blurb, description, details], i) => ({
  id,
  name,
  category,
  price: dollars * 100,
  wasPrice: was ? was * 100 : null,
  image,
  blurb,
  description,
  details,
  stock,
  lowStockAt: dollars > 400 ? 3 : 8,
  visible: true,
  createdAt: new Date(Date.UTC(2026, 11, 20 - i)).toISOString(),
}));

const people: [string, string, string, string, string][] = [
  ["Amara Nwosu", "amara@example.com", "14 Harbour Row", "Bristol", "United Kingdom"],
  ["Lukas Brandt", "lukas@example.com", "Lindenstrasse 8", "Leipzig", "Germany"],
  ["Sofia Reyes", "sofia@example.com", "210 Alder Street", "Denver", "United States"],
  ["Kenji Mori", "kenji@example.com", "3-12 Sakae", "Nagoya", "Japan"],
  ["Hanna Lind", "hanna@example.com", "Storgata 41", "Tromsø", "Norway"],
];

// [days ago, person, status, [product index, quantity]...]
const history: [number, number, OrderStatus, [number, number][]][] = [
  [0, 0, "Placed", [[11, 1], [7, 2]]],
  [1, 1, "Placed", [[3, 4]]],
  [1, 2, "Packed", [[16, 1], [8, 1]]],
  [3, 3, "Shipped", [[13, 1]]],
  [4, 4, "Shipped", [[0, 1], [6, 1]]],
  [6, 0, "Delivered", [[17, 1]]],
  [7, 2, "Delivered", [[1, 1]]],
  [8, 1, "Cancelled", [[14, 1]]],
  [10, 4, "Delivered", [[5, 1], [10, 2]]],
  [11, 3, "Delivered", [[4, 2]]],
  [13, 2, "Delivered", [[12, 1], [9, 1]]],
  [17, 0, "Delivered", [[15, 1]]],
  [22, 1, "Delivered", [[0, 1]]],
];

/** Dated relative to today so the dashboard always has recent activity. */
export const seedOrders: Order[] = history.map(([daysAgo, person, status, lines], i) => {
  const [name, email, address, city, country] = people[person];
  const items = lines.map(([p, qty]) => {
    const { id, name: productName, price, image } = seedProducts[p];
    return { productId: id, name: productName, price, qty, image };
  });
  const subtotal = items.reduce((sum, x) => sum + x.price * x.qty, 0);
  const shipping = subtotal >= 15000 ? 0 : 1200;
  return {
    id: `NC-${1048 - i}`,
    items,
    subtotal,
    shipping,
    total: subtotal + shipping,
    name,
    email,
    address,
    city,
    postcode: "00000",
    country,
    status,
    createdAt: new Date(Date.now() - daysAgo * 86400000 - i * 1300000).toISOString(),
  };
});
