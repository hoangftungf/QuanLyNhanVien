import { doc, setDoc, Timestamp } from 'firebase/firestore';
import { db } from '../firebase/config';

// Seed data for employees and users
export const seedData = async () => {
  try {
    console.log('Seeding data...');

    // 1. Create employee document
    const employeeId = 'emp001';
    await setDoc(doc(db, 'employees', employeeId), {
      fullName: 'Nguyễn Văn A',
      phone: '0901234567',
      address: '123 Nguyễn Huệ, Q1, HCM',
      dailyWage: 500000,
      isActive: true,
      createdAt: Timestamp.now(),
    });
    console.log('✓ Created employee: emp001');

    // 2. Create user document for nhanvien1@gmail.com
    const userUID = 'g6nc1O5302c9VOVXMu1g81p8Snv1';
    await setDoc(doc(db, 'users', userUID), {
      email: 'nhanvien1@gmail.com',
      role: 'employee',
      employeeId: employeeId,
      createdAt: Timestamp.now(),
    });
    console.log('✓ Created user: nhanvien1@gmail.com');

    // 3. Create more sample employees
    await setDoc(doc(db, 'employees', 'emp002'), {
      fullName: 'Trần Thị B',
      phone: '0912345678',
      address: '456 Lê Lợi, Q3, HCM',
      dailyWage: 450000,
      isActive: true,
      createdAt: Timestamp.now(),
    });
    console.log('✓ Created employee: emp002');

    await setDoc(doc(db, 'employees', 'emp003'), {
      fullName: 'Lê Văn C',
      phone: '0923456789',
      address: '789 Hai Bà Trưng, Q1, HCM',
      dailyWage: 550000,
      isActive: true,
      createdAt: Timestamp.now(),
    });
    console.log('✓ Created employee: emp003');

    console.log('\n✅ Seed data completed!');
    return true;
  } catch (error) {
    console.error('Error seeding data:', error);
    return false;
  }
};
