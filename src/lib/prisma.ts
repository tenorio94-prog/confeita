import { env } from "cloudflare:workers";
import { PrismaD1 } from "@prisma/adapter-d1";
import { PrismaClient } from "@/generated/prisma/client";

type WorkerEnv = { DB: D1Database };

const clientsByBinding = new WeakMap<object, PrismaClient>();

export function getPrisma(): PrismaClient {
  const db = (env as unknown as WorkerEnv).DB;
  if (!db) {
    throw new Error("Binding D1 'DB' não encontrado em cloudflare:workers env.");
  }
  let client = clientsByBinding.get(db);
  if (!client) {
    client = new PrismaClient({ adapter: new PrismaD1(db) });
    clientsByBinding.set(db, client);
  }
  return client;
}

export const prisma = new Proxy({} as PrismaClient, {
  get(_target, prop, receiver) {
    const client = getPrisma();
    const value = Reflect.get(client, prop, receiver);
    return typeof value === "function" ? value.bind(client) : value;
  },
});
