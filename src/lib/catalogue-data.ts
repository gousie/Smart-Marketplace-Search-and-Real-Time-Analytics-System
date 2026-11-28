import type { NewProduct } from "@/db/schema";

export const CATEGORY_NAMES = ["Laptops", "Mobiles", "Electronics", "Furniture", "Bikes", "Vehicles"] as const;
export type CategoryName = (typeof CATEGORY_NAMES)[number];

const photo = (id: string) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&fit=crop&w=900&h=680`;

export const CATEGORY_IMAGES: Record<string, string> = {
  Laptops: photo("205420"),
  Mobiles: photo("7068406"),
  Electronics: photo("2919003"),
  Furniture: photo("6312042"),
  Bikes: photo("36782040"),
  Vehicles: photo("1715193"),
};

export const HAND_CHECKED_IDS = ["SW-1001", "SW-1002", "SW-1003", "SW-1013", "SW-1018"];

export const HAND_TRACE_FIXTURE: NewProduct[] = [
  { id: "SW-1001", title: "Dell Inspiron 14 5420", description: "Lightweight 14-inch laptop with Intel i5, 16GB RAM and 512GB SSD. A dependable everyday machine for programming and study.", category: "Laptops", price: 38999, stock: 1, condition: "Like new", location: "Bengaluru", imageUrl: photo("205420"), seller: "Aarav M.", featured: true },
  { id: "SW-1002", title: "Lenovo IdeaPad Slim 5", description: "Slim, portable laptop with Ryzen 5, 16GB memory and all-day battery life. Great for coding on the go.", category: "Laptops", price: 46900, stock: 1, condition: "Good", location: "Mumbai", imageUrl: photo("1187692"), seller: "Meera S.", featured: true },
  { id: "SW-1003", title: "Apple MacBook Air M1", description: "Lightweight MacBook laptop with M1 chip, 8GB RAM and 256GB storage. Perfect for development and creative work.", category: "Laptops", price: 57999, stock: 1, condition: "Like new", location: "Delhi", imageUrl: photo("129208"), seller: "Rohan K.", featured: true },
  { id: "SW-1004", title: "HP Pavilion 15 i7", description: "Powerful 15-inch laptop for editing, gaming and programming. Intel i7 processor and spacious SSD.", category: "Laptops", price: 62500, stock: 1, condition: "Good", location: "Hyderabad", imageUrl: photo("574086"), seller: "Neha P.", featured: true },
  { id: "SW-1005", title: "ASUS VivoBook 15", description: "Everyday notebook computer with 8GB RAM and fast storage. Neat and ready for its next owner.", category: "Laptops", price: 32990, stock: 0, condition: "Good", location: "Pune", imageUrl: photo("943596"), seller: "Vikram R.", featured: false },
  { id: "SW-1006", title: "Apple iPhone 13 · 128GB", description: "Midnight iPhone 13 with excellent battery health, original box and charger. Carefully kept.", category: "Mobiles", price: 29999, stock: 1, condition: "Like new", location: "Bengaluru", imageUrl: photo("7068406"), seller: "Ananya D.", featured: true },
  { id: "SW-1007", title: "Samsung Galaxy S22", description: "Compact flagship smartphone with a beautiful display and excellent camera. Fully functional.", category: "Mobiles", price: 24999, stock: 1, condition: "Good", location: "Chennai", imageUrl: photo("30165488"), seller: "Karthik N.", featured: true },
  { id: "SW-1008", title: "Sony WH-1000XM4 Headphones", description: "Wireless over-ear headphones with excellent noise cancellation and travel case.", category: "Electronics", price: 15999, stock: 1, condition: "Like new", location: "Mumbai", imageUrl: photo("2919003"), seller: "Ishita G.", featured: true },
  { id: "SW-1009", title: "Canon EOS 200D II Camera", description: "Lightweight DSLR camera with kit lens, battery and bag. A wonderful first camera.", category: "Electronics", price: 39999, stock: 1, condition: "Good", location: "Delhi", imageUrl: photo("3944802"), seller: "Aditya B.", featured: true },
  { id: "SW-1010", title: "Modern Accent Lounge Chair", description: "Comfortable curved lounge chair in warm beige. A beautiful addition to any living room.", category: "Furniture", price: 5500, stock: 1, condition: "Good", location: "Bengaluru", imageUrl: photo("6312042"), seller: "Tara J.", featured: true },
  { id: "SW-1011", title: "Urban Road Bicycle", description: "Well-maintained road cycle with lightweight frame. Ideal for weekday rides and weekend adventures.", category: "Bikes", price: 7999, stock: 1, condition: "Good", location: "Pune", imageUrl: photo("36782040"), seller: "Sahil A.", featured: true },
  { id: "SW-1012", title: "Apple iPad 9th Generation", description: "Versatile 10.2-inch tablet, 64GB Wi-Fi. Perfect for reading, notes and everyday browsing.", category: "Electronics", price: 19999, stock: 1, condition: "Like new", location: "Hyderabad", imageUrl: photo("265655"), seller: "Priya V.", featured: true },
  { id: "SW-1013", title: "Acer Aspire 7 Ryzen 5", description: "Performance laptop with Ryzen 5, dedicated graphics, 16GB RAM and 512GB SSD. Ready for programming projects.", category: "Laptops", price: 49999, stock: 1, condition: "Good", location: "Bengaluru", imageUrl: photo("3283530"), seller: "Nikhil C.", featured: true },
  { id: "SW-1014", title: "Dell XPS 13 Ultrabook", description: "Premium compact laptop with edge-to-edge display and sleek aluminium build. Includes original adapter.", category: "Laptops", price: 83999, stock: 1, condition: "Like new", location: "Mumbai", imageUrl: photo("18104"), seller: "Diya L.", featured: false },
  { id: "SW-1015", title: "OnePlus Nord CE 3", description: "Smooth everyday smartphone in great condition with original cable and case.", category: "Mobiles", price: 16999, stock: 0, condition: "Good", location: "Delhi", imageUrl: photo("6373146"), seller: "Kabir T.", featured: false },
  { id: "SW-1016", title: "Solid Wood Study Desk", description: "Sturdy minimalist wooden writing desk with plenty of room for a laptop and books.", category: "Furniture", price: 6900, stock: 1, condition: "Good", location: "Chennai", imageUrl: photo("5570227"), seller: "Riya H.", featured: true },
  { id: "SW-1017", title: "Logitech MX Master 3S", description: "Ergonomic wireless mouse with precision scrolling. Ideal companion for a work setup.", category: "Electronics", price: 5499, stock: 1, condition: "Like new", location: "Bengaluru", imageUrl: photo("11340544"), seller: "Arjun W.", featured: false },
  { id: "SW-1018", title: "HP 14s Ryzen 5 Laptop", description: "Compact and lightweight notebook with Ryzen 5, 8GB RAM and SSD. Ideal for students and coding.", category: "Laptops", price: 35999, stock: 2, condition: "Good", location: "Pune", imageUrl: photo("943596"), seller: "Sana F.", featured: true },
  { id: "SW-1019", title: "Classic City Scooter", description: "Reliable daily commuter scooter, recently serviced and ready to ride.", category: "Vehicles", price: 105000, stock: 1, condition: "Good", location: "Hyderabad", imageUrl: photo("1715193"), seller: "Rahul S.", featured: false },
  { id: "SW-1020", title: "Samsung 24-inch Monitor", description: "Crisp full HD display for a comfortable home office setup. HDMI cable included.", category: "Electronics", price: 6999, stock: 1, condition: "Good", location: "Mumbai", imageUrl: photo("1714208"), seller: "Maya N.", featured: true },
];

const templates = [
  { title: "Dell Inspiron 14 Laptop", description: "Portable lightweight laptop with SSD storage for coding, programming and everyday work.", category: "Laptops", price: 38000, image: photo("205420") },
  { title: "Lenovo IdeaPad Slim Laptop", description: "Slim notebook computer with fast startup, excellent battery and a comfortable keyboard for developers.", category: "Laptops", price: 42000, image: photo("1187692") },
  { title: "MacBook Air Laptop", description: "Lightweight laptop for creative work and software development, complete with charger.", category: "Laptops", price: 58000, image: photo("129208") },
  { title: "ASUS VivoBook Laptop", description: "Reliable laptop for study, programming and browsing with speedy solid state storage.", category: "Laptops", price: 34000, image: photo("943596") },
  { title: "Samsung Galaxy Smartphone", description: "Smooth Android phone with clear display, strong battery and great camera.", category: "Mobiles", price: 23000, image: photo("30165488") },
  { title: "Apple iPhone Smartphone", description: "Beautifully maintained phone with original charger and protective case.", category: "Mobiles", price: 32000, image: photo("7068406") },
  { title: "Wireless Studio Headphones", description: "Comfortable over-ear headphones for music, calls and focused work.", category: "Electronics", price: 9500, image: photo("2919003") },
  { title: "Digital Camera Kit", description: "Great starter camera in good condition with lens and carrying case.", category: "Electronics", price: 27000, image: photo("3944802") },
  { title: "Modern Lounge Chair", description: "A comfortable contemporary chair for living rooms and reading corners.", category: "Furniture", price: 7200, image: photo("6312042") },
  { title: "Wooden Home Office Desk", description: "Sturdy study desk with space for your computer and everyday essentials.", category: "Furniture", price: 6100, image: photo("5570227") },
  { title: "Urban Road Bicycle", description: "Lightweight cycle, recently tuned and ready for city rides.", category: "Bikes", price: 12500, image: photo("36782040") },
  { title: "City Commuter Scooter", description: "Reliable two-wheeler for easy daily travel. Papers available.", category: "Vehicles", price: 68000, image: photo("1715193") },
] as const;

const locations = ["Bengaluru", "Mumbai", "Delhi", "Pune", "Hyderabad", "Chennai", "Kolkata", "Ahmedabad"];
const variants = ["8GB / 256GB", "16GB / 512GB", "Excellent condition", "With accessories", "Special edition", "Well maintained", "Ready to use"];

export function makeCatalogue(): NewProduct[] {
  const generated: NewProduct[] = Array.from({ length: 980 }, (_, index) => {
    const template = templates[index % templates.length];
    const variant = variants[Math.floor(index / templates.length) % variants.length];
    const variation = ((index * 7919) % 11000) - 4000;
    return {
      id: `SW-${2001 + index}`,
      title: `${template.title} · ${variant}`,
      description: `${template.description} Available for local pickup in ${locations[index % locations.length]}.`,
      category: template.category,
      price: Math.max(1500, template.price + variation),
      stock: index % 11 === 0 ? 0 : index % 17 === 0 ? 2 : 1,
      version: 1,
      condition: index % 4 === 0 ? "Like new" : "Good",
      location: locations[index % locations.length],
      imageUrl: template.image,
      seller: ["Aarav M.", "Meera S.", "Rohan K.", "Priya V.", "Sahil A.", "Tara J."][index % 6],
      featured: false,
    };
  });
  return [...HAND_TRACE_FIXTURE, ...generated];
}

export function fixtureCsv(): string {
  const fields = ["id", "title", "description", "category", "price", "stock", "condition", "location", "imageUrl", "seller"] as const;
  const escape = (value: unknown) => `"${String(value ?? "").replaceAll('"', '""')}"`;
  return [fields.join(","), ...HAND_TRACE_FIXTURE.map((row) => fields.map((field) => escape(row[field])).join(","))].join("\n");
}
