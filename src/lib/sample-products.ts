export const SAMPLE_CATEGORIES = ["เครื่องดื่ม", "อาหาร", "ของใช้"] as const;

export const SAMPLE_PRODUCTS = [
  { name: "น้ำดื่มคริสตัล 600 มล.", price: 10, barcode: "8851959132012", stock: 48, category: "เครื่องดื่ม" },
  { name: "มาม่า ต้มยำกุ้ง", price: 8, barcode: "8850987101168", stock: 72, category: "อาหาร" },
  { name: "กาแฟเบอร์ดี้ โรบัสต้า", price: 15, barcode: "8851123212016", stock: 36, category: "เครื่องดื่ม" },
  { name: "โค้ก 325 มล.", price: 13, barcode: "8851959133255", stock: 24, category: "เครื่องดื่ม" },
  { name: "เลย์ รสโนริสาหร่าย", price: 20, barcode: "8850718801123", stock: 18, category: "อาหาร" },
  { name: "ไข่ไก่ เบอร์ 2 (ฟอง)", price: 4.5, barcode: "8850000000002", stock: 60, category: "อาหาร" },
  { name: "นมเมจิ รสจืด 200 มล.", price: 12, barcode: "8850188321017", stock: 30, category: "เครื่องดื่ม" },
  { name: "ยาสีฟันคอลเกต", price: 45, barcode: "8850006310111", stock: 12, category: "ของใช้" },
  { name: "ทิชชู่เปา", price: 35, barcode: "8850000450018", stock: 8, category: "ของใช้" },
  { name: "สบู่ลักส์", price: 22, barcode: "8851932001456", stock: 0, category: "ของใช้" },
] as const;
