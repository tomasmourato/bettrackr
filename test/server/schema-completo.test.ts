import { expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// Uma instalação nova só corre o db/schema.sql. O que uma migração criar e lá
// não estiver falha no primeiro pedido que lhe toque - foi assim que faltou o
// índice de que todas as importações dependem.

const DB = join(import.meta.dir, "../../db");
const read = (path: string) => readFileSync(path, "utf8").replace(/--[^\n]*/g, "").toLowerCase();
const schema = read(join(DB, "schema.sql"));
const has = (name: string) => new RegExp(`\\b${name}\\b`).test(schema);

test("o schema.sql tem as tabelas, os índices e as colunas das migrações", () => {
  const missing: string[] = [];
  for (const file of readdirSync(join(DB, "migrations"))) {
    const sql = read(join(DB, "migrations", file));
    const names = [
      ...sql.matchAll(/create\s+(?:table|unique index|index)\s+if not exists\s+(\w+)/g),
      ...sql.matchAll(/add column if not exists\s+(\w+)/g),
    ];
    for (const [, name] of names) if (!has(name)) missing.push(`${file}: ${name}`);
  }
  expect(missing).toEqual([]);
});

test("os papéis são os da última migração", () => {
  expect(schema).toContain("check (role in ('user', 'admin', 'founder', 'botuser'))");
});
