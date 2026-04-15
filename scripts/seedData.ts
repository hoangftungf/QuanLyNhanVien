/**
 * Seed Data Script
 *
 * Để chạy script này, bạn cần:
 * 1. Cấu hình Firebase trong src/firebase/config.ts
 * 2. Chạy: npx ts-node scripts/seedData.ts
 *
 * HOẶC tạo data trực tiếp trong Firebase Console
 */

// Cấu trúc dữ liệu mẫu cho Firebase Console

/**
 * Collection: users
 * Document ID: (tự động từ Firebase Auth UID)
 */
const sampleUsers = [
  {
    email: "admin@company.com",
    role: "admin",
    employeeId: null,
    createdAt: new Date(),
  },
  {
    email: "nhanvien1@company.com",
    role: "employee",
    employeeId: "emp001", // Link đến document trong employees collection
    createdAt: new Date(),
  },
  {
    email: "nhanvien2@company.com",
    role: "employee",
    employeeId: "emp002",
    createdAt: new Date(),
  },
];

/**
 * Collection: employees
 */
const sampleEmployees = [
  {
    id: "emp001",
    fullName: "Nguyễn Văn A",
    phone: "0901234567",
    address: "123 Nguyễn Huệ, Q1, TP.HCM",
    dailyWage: 500000,
    isActive: true,
    createdAt: new Date(),
  },
  {
    id: "emp002",
    fullName: "Trần Thị B",
    phone: "0912345678",
    address: "456 Lê Lợi, Q3, TP.HCM",
    dailyWage: 450000,
    isActive: true,
    createdAt: new Date(),
  },
  {
    id: "emp003",
    fullName: "Lê Văn C",
    phone: "0923456789",
    address: "789 Hai Bà Trưng, Q1, TP.HCM",
    dailyWage: 550000,
    isActive: true,
    createdAt: new Date(),
  },
];

/**
 * HƯỚNG DẪN TẠO ADMIN ĐẦU TIÊN
 *
 * 1. Vào Firebase Console > Authentication > Users
 * 2. Nhấn "Add user"
 * 3. Nhập email: admin@company.com, password: Admin123!
 * 4. Copy UID của user vừa tạo
 *
 * 5. Vào Firestore Database
 * 6. Tạo collection "users"
 * 7. Thêm document với ID = UID vừa copy
 * 8. Thêm các fields:
 *    - email: "admin@company.com"
 *    - role: "admin"
 *    - createdAt: (timestamp)
 *
 * 9. Tạo collection "employees" và thêm các document mẫu
 *
 * 10. Để tạo tài khoản nhân viên:
 *     - Tạo user trong Authentication
 *     - Tạo document trong "users" collection với:
 *       - email: email của user
 *       - role: "employee"
 *       - employeeId: ID của employee document
 */

console.log("=== SAMPLE DATA FOR FIREBASE ===");
console.log("\nUsers:");
console.log(JSON.stringify(sampleUsers, null, 2));
console.log("\nEmployees:");
console.log(JSON.stringify(sampleEmployees, null, 2));
