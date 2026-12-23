import { readFile, writeFile } from "node:fs/promises";
import process from "node:process";
import pg from "pg";

const connectionString = process.env.DATABASE_OWNER_URL
  || process.env.DATABASE_URL
  || "postgresql://novae:novae-local@127.0.0.1:55432/novae";

const outputUrl = new URL("../cloudflare/src/backend/database/schema.generated.ts", import.meta.url);
const checkOnly = process.argv.includes("--check");
const client = new pg.Client({ connectionString });
await client.connect();

const SCALAR_TYPES = new Map([
  ["boolean", "boolean"],
  ["bigint", "number"],
  ["double precision", "number"],
  ["integer", "number"],
  ["numeric", "number"],
  ["real", "number"],
  ["smallint", "number"],
  ["json", "Json"],
  ["jsonb", "Json"],
  ["void", "void"],
]);
const ROW_TYPE_PATTERN = /^app_private\.([a-z_][a-z0-9_]*)$/u;

function tsType(databaseType) {
  if (databaseType.endsWith("[]")) return `${tsType(databaseType.slice(0, -2))}[]`;
  const rowType = ROW_TYPE_PATTERN.exec(databaseType)?.[1];
  if (rowType) return `GeneratedDatabaseTables[${JSON.stringify(rowType)}]`;
  return SCALAR_TYPES.get(databaseType) ?? "string";
}

function isJson(databaseType) {
  return databaseType === "json" || databaseType === "jsonb";
}

/** `{ name: type; … }`, with `Record<string, never>` for a function that takes nothing. */
function objectType(fields) {
  if (fields.length === 0) return "Record<string, never>";
  return `{ ${fields.map(({ name, optional, type }) =>
    `${JSON.stringify(name)}${optional ? "?" : ""}: ${tsType(type)}`).join("; ")} }`;
}

function describeFunction({ argument_modes: modes, argument_names: names, argument_types: types, ...fn }) {
  const parameters = types.map((type, index) => ({ mode: modes?.[index] ?? "i", name: names?.[index], type }));
  const inputs = parameters.filter(({ mode }) => mode === "i");
  const columns = parameters.filter(({ mode }) => mode === "t");
  const firstOptional = inputs.length - fn.default_count;
  const row = columns.length > 0 ? objectType(columns) : tsType(fn.return_type);
  return {
    args: objectType(inputs.map((input, index) => ({ ...input, optional: index >= firstOptional }))),
    jsonArguments: inputs.filter(({ type }) => isJson(type)).map(({ name }) => name),
    name: fn.name,
    returns: fn.returns_set ? `Array<${row}>` : row,
    returnsSet: fn.returns_set,
  };
}

try {
  const { rows: columns } = await client.query(`
    select c.relname as table_name, a.attname as column_name,
      format_type(a.atttypid, null) as data_type, not a.attnotnull as nullable
    from pg_attribute a
    join pg_class c on c.oid=a.attrelid
    join pg_namespace n on n.oid=c.relnamespace
    where n.nspname='app_private' and c.relkind in ('r', 'p', 'v')
      and a.attnum > 0 and not a.attisdropped
    order by c.relname, a.attnum
  `);
  const { rows: functionRows } = await client.query(`
    select p.proname as name, p.proretset as returns_set, p.pronargdefaults as default_count,
      p.proargnames as argument_names, p.proargmodes::text[] as argument_modes,
      format_type(p.prorettype, null) as return_type,
      array(
        select format_type(argument.type, null)
        from unnest(coalesce(p.proallargtypes, p.proargtypes::oid[])) with ordinality as argument(type, position)
        order by argument.position
      ) as argument_types
    from pg_proc p
    join pg_namespace n on n.oid=p.pronamespace
    where n.nspname='app_api'
    order by p.proname
  `);
  const functions = functionRows.map(describeFunction);
  const tables = Map.groupBy(columns, (column) => column.table_name);

  const lines = [
    "// Generated from the fully migrated PostgreSQL schema. Do not edit by hand.",
    "export type Json = boolean | null | number | string | Json[] | { [key: string]: Json | undefined };",
    "",
    "export interface GeneratedDatabaseTables {",
  ];
  for (const [tableName, entries] of tables) {
    lines.push(`  ${JSON.stringify(tableName)}: {`);
    for (const column of entries) {
      const nullable = column.nullable ? " | null" : "";
      lines.push(`    ${JSON.stringify(column.column_name)}: ${tsType(column.data_type)}${nullable};`);
    }
    lines.push("  };");
  }
  lines.push("}", "", "export interface GeneratedDatabaseFunctions {");
  for (const fn of functions) {
    lines.push(`  ${JSON.stringify(fn.name)}: {`, `    Args: ${fn.args};`, `    Returns: ${fn.returns};`, "  };");
  }
  lines.push(
    "}",
    "",
    "/** Functions that answer with rows rather than one value. */",
    "export const SET_RETURNING_FUNCTIONS: ReadonlySet<string> = new Set([",
    ...functions.filter((fn) => fn.returnsSet).map((fn) => `  ${JSON.stringify(fn.name)},`),
    "]);",
    "",
    "/** Arguments the driver must send as JSON text; it would turn a bare array into a PostgreSQL array. */",
    "export const JSON_FUNCTION_ARGUMENTS: ReadonlyMap<string, readonly string[]> = new Map([",
    ...functions.filter((fn) => fn.jsonArguments.length > 0)
      .map((fn) => `  [${JSON.stringify(fn.name)}, ${JSON.stringify(fn.jsonArguments)}],`),
    "]);",
  );
  const generated = `${lines.join("\n")}\n`;

  if (checkOnly) {
    const current = await readFile(outputUrl, "utf8").catch(() => "");
    if (current !== generated) {
      process.stderr.write("Generated database contracts are stale. Run bun run generate:database-contracts against the migrated schema.\n");
      process.exitCode = 1;
    } else {
      process.stdout.write("Generated database contracts match the migrated schema.\n");
    }
  } else {
    await writeFile(outputUrl, generated);
    process.stdout.write("Generated Worker database contracts from PostgreSQL.\n");
  }
} finally {
  await client.end();
}
