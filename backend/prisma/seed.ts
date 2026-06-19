import { PrismaClient, Role } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import * as bcrypt from 'bcrypt';
import 'dotenv/config';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Seeding database...');

  // Clean existing data in reverse order of dependencies
  await prisma.roundRobinState.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.projectAsset.deleteMany();
  await prisma.project.deleteMany();
  await prisma.agent.deleteMany();
  await prisma.client.deleteMany();
  await prisma.user.deleteMany();

  const saltRounds = 10;
  const superAdminPasswordHash = await bcrypt.hash('superadmin123', saltRounds);
  const adminPasswordHash = await bcrypt.hash('admin123', saltRounds);
  const clientPasswordHash = await bcrypt.hash('client123', saltRounds);
  const agentPasswordHash = await bcrypt.hash('agent123', saltRounds);

  // 1. Create Super Admin
  const superAdminUser = await prisma.user.create({
    data: {
      email: 'superadmin@webwork.com',
      password: superAdminPasswordHash,
      role: Role.SUPER_ADMIN,
      name: 'Super Admin',
    },
  });
  console.log(`Created super admin user: ${superAdminUser.email}`);

  // 2. Create Admins
  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@webwork.com',
      password: adminPasswordHash,
      role: Role.ADMIN,
      name: 'System Admin',
    },
  });
  console.log(`Created admin user: ${adminUser.email}`);

  // 2. Create Clients
  const client1User = await prisma.user.create({
    data: {
      email: 'client1@webwork.com',
      password: clientPasswordHash,
      role: Role.CLIENT,
      name: 'John Client',
      client: {
        create: {
          company: 'Acme Corp',
        },
      },
    },
  });
  console.log(`Created client user: ${client1User.email}`);

  const client2User = await prisma.user.create({
    data: {
      email: 'client2@webwork.com',
      password: clientPasswordHash,
      role: Role.CLIENT,
      name: 'Jane Client',
      client: {
        create: {
          company: 'Initech LLC',
        },
      },
    },
  });
  console.log(`Created client user: ${client2User.email}`);

  // 3. Create Agents
  const agent1User = await prisma.user.create({
    data: {
      email: 'agent1@webwork.com',
      password: agentPasswordHash,
      role: Role.AGENT,
      name: 'Agent Smith',
      agent: {
        create: {
          isAvailable: true,
        },
      },
    },
    include: { agent: true },
  });
  console.log(`Created agent: ${agent1User.email} (ID: ${agent1User.agent?.id})`);

  const agent2User = await prisma.user.create({
    data: {
      email: 'agent2@webwork.com',
      password: agentPasswordHash,
      role: Role.AGENT,
      name: 'Agent Jones',
      agent: {
        create: {
          isAvailable: true,
        },
      },
    },
    include: { agent: true },
  });
  console.log(`Created agent: ${agent2User.email} (ID: ${agent2User.agent?.id})`);

  const agent3User = await prisma.user.create({
    data: {
      email: 'agent3@webwork.com',
      password: agentPasswordHash,
      role: Role.AGENT,
      name: 'Agent Brown',
      agent: {
        create: {
          isAvailable: true,
        },
      },
    },
    include: { agent: true },
  });
  console.log(`Created agent: ${agent3User.email} (ID: ${agent3User.agent?.id})`);

  // Initialize Round Robin state
  await prisma.roundRobinState.create({
    data: {
      id: 1,
      lastAgentId: null,
    },
  });
  console.log('Initialized Round Robin state.');

  console.log('Database seeding complete!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
