
import bcrypt from 'bcryptjs';
import { User } from './models/User';
import { Lead } from './models/Lead';
import { connectDB } from './config/db';


const seedData = async () => {
  try {
    await connectDB();

    // Clear existing data
    console.log('Cleaning database...');
    await User.deleteMany({});
    await Lead.deleteMany({});

    console.log('Creating users...');
    const hashedPassword = await bcrypt.hash('Password123', 10);

    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      password: hashedPassword,
      role: 'admin',
    });

    const sales = await User.create({
      name: 'Sales Rep',
      email: 'sales@example.com',
      password: hashedPassword,
      role: 'sales',
    });

    console.log('Creating leads...');
    const leads = [
      { name: 'John Doe', email: 'john@example.com', status: 'New', source: 'Website', createdBy: admin._id },
      { name: 'Sarah Miller', email: 'sarah@test.com', status: 'Qualified', source: 'Instagram', createdBy: admin._id },
      { name: 'Mike Ross', email: 'mike@pearson.com', status: 'Contacted', source: 'Referral', createdBy: sales._id },
      { name: 'Harvey Specter', email: 'harvey@law.com', status: 'New', source: 'Website', createdBy: sales._id },
      { name: 'Rachel Zane', email: 'rachel@law.com', status: 'Lost', source: 'Instagram', createdBy: sales._id },
      { name: 'Louis Litt', email: 'louis@mud.com', status: 'Qualified', source: 'Website', createdBy: admin._id },
      { name: 'Donna Paulsen', email: 'donna@co.com', status: 'Contacted', source: 'Referral', createdBy: sales._id },
      { name: 'Robert Zane', email: 'robert@zane.com', status: 'New', source: 'Instagram', createdBy: admin._id },
      { name: 'Jessica Pearson', email: 'jessica@boss.com', status: 'Qualified', source: 'Website', createdBy: sales._id },
      { name: 'Gretchen Bodinski', email: 'gretchen@office.com', status: 'Contacted', source: 'Referral', createdBy: admin._id },
      { name: 'Katrina Bennett', email: 'katrina@law.com', status: 'New', source: 'Instagram', createdBy: sales._id },
      { name: 'Alex Williams', email: 'alex@firm.com', status: 'Lost', source: 'Website', createdBy: admin._id },
      { name: 'Samantha Wheeler', email: 'samantha@law.com', status: 'Qualified', source: 'Referral', createdBy: sales._id },
      { name: 'Harold Gunderson', email: 'harold@g.com', status: 'New', source: 'Website', createdBy: admin._id },
      { name: 'Travis Tanner', email: 'travis@law.com', status: 'Lost', source: 'Instagram', createdBy: sales._id },
    ];

    await Lead.insertMany(leads);

    console.log('✅ Seeding complete!');
    console.log('--- Credentials ---');
    console.log('Admin: admin@example.com / Password123');
    console.log('Sales: sales@example.com / Password123');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
};

seedData();
