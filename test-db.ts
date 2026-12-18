import { db } from "./src/prisma/db";

console.log("ORM:", typeof db.orm);

console.log(
  "User.where:",
  typeof (db.orm.public.User as any).where
);

console.log(
  "User.insert:",
  typeof (db.orm.public.User as any).insert
);

console.log(
  "User.create:",
  typeof (db.orm.public.User as any).create
);

console.log(
  "User.first:",
  typeof (db.orm.public.User as any).first
);