import Database from 'better-sqlite3';
import path from 'path';
import bcrypt from 'bcryptjs';

const dbPath = process.env.DB_PATH || path.join(__dirname, '../sweet_shop.db');
const db = new Database(dbPath);

async function createAdmin() {
  const username = process.argv[2] || 'admin';
  const email = process.argv[3] || 'admin@example.com';
  const password = process.argv[4] || 'admin123';

  try {
    // Check if user already exists
    const existingUser = db.prepare('SELECT * FROM users WHERE username = ? OR email = ?').get(username, email);
    
    if (existingUser) {
      // Update existing user to admin
      const hashedPassword = await bcrypt.hash(password, 10);
      db.prepare('UPDATE users SET password = ?, role = ? WHERE id = ?').run(
        hashedPassword,
        'admin',
        (existingUser as any).id
      );
      console.log(`✅ User "${username}" updated to admin role successfully!`);
    } else {
      // Create new admin user
      const hashedPassword = await bcrypt.hash(password, 10);
      db.prepare('INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)').run(
        username,
        email,
        hashedPassword,
        'admin'
      );
      console.log(`✅ Admin user "${username}" created successfully!`);
    }
    
    console.log('\n📝 Admin Credentials:');
    console.log(`   Username: ${username}`);
    console.log(`   Email: ${email}`);
    console.log(`   Password: ${password}`);
    console.log('\n✅ You can now login with these credentials!');
    
  } catch (error: any) {
    console.error('❌ Error creating admin user:', error.message);
    process.exit(1);
  } finally {
    db.close();
  }
}

createAdmin();
