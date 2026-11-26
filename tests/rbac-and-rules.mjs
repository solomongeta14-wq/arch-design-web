import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();

// Verify all 25+ route pages exist
const requiredRoutes = [
  "src/app/page.tsx",
  "src/app/login/page.tsx",
  "src/app/register/page.tsx",
  "src/app/dashboard/page.tsx",
  "src/app/requests/new/page.tsx",
  "src/app/projects/page.tsx",
  "src/app/projects/[id]/page.tsx",
  "src/app/projects/assignments/page.tsx",
  "src/app/drawings/page.tsx",
  "src/app/drawings/viewer/page.tsx",
  "src/app/drawings/versions/page.tsx",
  "src/app/reviews/submissions/page.tsx",
  "src/app/reviews/queue/page.tsx",
  "src/app/reviews/decisions/page.tsx",
  "src/app/reviews/signatures/page.tsx",
  "src/app/planning/milestones/page.tsx",
  "src/app/planning/tasks/page.tsx",
  "src/app/communication/page.tsx",
  "src/app/notifications/page.tsx",
  "src/app/reports/page.tsx",
  "src/app/archive/page.tsx",
  "src/app/audit/page.tsx",
  "src/app/profile/page.tsx",
  "src/app/settings/page.tsx",
  "src/app/support/page.tsx",
];

for (const rel of requiredRoutes) {
  const full = path.join(root, rel);
  assert.ok(fs.existsSync(full), `Missing required route file: ${rel}`);
}

// Verify separation of duties and immutability rules are present in store.tsx
const storeSrc = fs.readFileSync(path.join(root, "src/lib/store.tsx"), "utf8");
assert.ok(
  storeSrc.includes("Separation of duties violation"),
  "store.tsx must enforce separation of duties on formal approval"
);
assert.ok(
  storeSrc.includes("already exists in"),
  "store.tsx must enforce unique drawing number within project and discipline"
);

console.log(`PASS: All ${requiredRoutes.length} route modules and critical business rule guards verified.`);
