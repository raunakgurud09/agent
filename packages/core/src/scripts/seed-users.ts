import "dotenv/config";
import { db, pool } from "../db/client";
import { usersTable } from "../db/schema";

const dummyUsers = [
  {
    first_name: "Aarav",
    last_name: "Sharma",
    age: 24,
    email: "aarav.sharma@example.com",
  },
  {
    first_name: "Isha",
    last_name: "Patel",
    age: 27,
    email: "isha.patel@example.com",
  },
  {
    first_name: "Rohan",
    last_name: "Mehta",
    age: 31,
    email: "rohan.mehta@example.com",
  },
  {
    first_name: "Neha",
    last_name: "Gupta",
    age: 22,
    email: "neha.gupta@example.com",
  },
  {
    first_name: "Kabir",
    last_name: "Reddy",
    age: 29,
    email: "kabir.reddy@example.com",
  },
  {
    first_name: "Anaya",
    last_name: "Verma",
    age: 26,
    email: "anaya.verma@example.com",
  },
  {
    first_name: "Vikram",
    last_name: "Nair",
    age: 34,
    email: "vikram.nair@example.com",
  },
  {
    first_name: "Mira",
    last_name: "Iyer",
    age: 28,
    email: "mira.iyer@example.com",
  },
  {
    first_name: "Arjun",
    last_name: "Kapoor",
    age: 30,
    email: "arjun.kapoor@example.com",
  },
  {
    first_name: "Sana",
    last_name: "Khan",
    age: 25,
    email: "sana.khan@example.com",
  },
];

async function main() {
  const inserted = await db
    .insert(usersTable)
    .values(dummyUsers)
    .onConflictDoNothing({ target: usersTable.email })
    .returning({ id: usersTable.id, email: usersTable.email });

  console.log(`Seed complete: inserted ${inserted.length} users`);
}

main()
  .catch((error) => {
    console.error("Failed to seed users", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
