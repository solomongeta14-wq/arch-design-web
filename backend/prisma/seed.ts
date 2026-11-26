import { PrismaClient, UserRole, OrganizationStatus, ProjectStatus } from "@prisma/client";
import * as bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("ArchFlow2026!", 10);

  const org = await prisma.organization.upsert({
    where: { licenseNumber: "AIA-LIC-88412" },
    update: {},
    create: {
      name: "Vanguard Architects & Partners",
      type: "Architecture Firm",
      licenseNumber: "AIA-LIC-88412",
      address: "450 Market St, San Francisco, CA",
      contactEmail: "admin@vanguardarch.example.com",
      status: OrganizationStatus.VERIFIED,
    },
  });

  const users = [
    { email: "elena.vance@archflow.io", name: "Elena Vance", role: UserRole.SUPER_ADMIN, title: "Super Administrator" },
    { email: "marcus.sterling@vanguardarch.example.com", name: "Marcus Sterling", role: UserRole.ORG_ADMIN, title: "Managing Principal" },
    { email: "priya.nair@vanguardarch.example.com", name: "Priya Nair", role: UserRole.PROJECT_MANAGER, title: "Senior Project Manager" },
    { email: "liam.chen@vanguardarch.example.com", name: "Liam Chen", role: UserRole.ARCHITECT_ENGINEER, title: "Lead Project Architect" },
    { email: "arthur.pendelton@apexmep.example.com", name: "Dr. Arthur Pendelton", role: UserRole.REVIEWER, title: "Chief Technical Reviewer" },
    { email: "victoria.mercer@vanguardarch.example.com", name: "Victoria Mercer", role: UserRole.APPROVING_OFFICER, title: "Director of Design Compliance" },
    { email: "daniel.brooks@horizoncivic.example.com", name: "Daniel Brooks", role: UserRole.CLIENT, title: "VP Capital Projects" },
    { email: "hannah.park@vanguardarch.example.com", name: "Hannah Park", role: UserRole.DOCUMENT_CONTROLLER, title: "Lead Document Controller" },
  ];

  for (const u of users) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: {
        email: u.email,
        name: u.name,
        passwordHash,
        role: u.role,
        title: u.title,
        emailVerified: true,
        organizationId: org.id,
      },
    });
  }

  const pm = await prisma.user.findUniqueOrThrow({ where: { email: "priya.nair@vanguardarch.example.com" } });
  const client = await prisma.user.findUniqueOrThrow({ where: { email: "daniel.brooks@horizoncivic.example.com" } });

  await prisma.project.upsert({
    where: { id: "PRJ-2026-001" },
    update: {},
    create: {
      id: "PRJ-2026-001",
      name: "Cascadia Civic Library & Innovation Hub",
      clientId: client.id,
      organizationId: org.id,
      category: "Civic & Cultural",
      managerId: pm.id,
      siteLocation: "Seattle, WA",
      status: ProjectStatus.UNDER_REVIEW,
      startDate: new Date("2026-08-20"),
      targetDate: new Date("2027-06-30"),
      description: "Four-story mass-timber civic library and public digital commons.",
    },
  });

  console.log("Seeded ArchFlow PostgreSQL database successfully.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
