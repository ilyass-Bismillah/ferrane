// Stands in for Supabase's Data API: only the request shapes this app sends.
// Queries run under the real roles, so row level security applies as usual.

/** [child table, foreign key column, parent table] */
const RELATIONS = [
  ["products", "collection_id", "collections"],
  ["product_variants", "product_id", "products"],
  ["countries", "zone_id", "shipping_zones"],
  ["order_items", "order_id", "orders"],
  ["order_events", "order_id", "orders"],
];
const NOT_FILTERS = new Set(["select", "limit", "offset", "columns"]);

function ident(name) {
  if (!/^[a-z_][a-z0-9_]*$/.test(name)) throw new Error(`Unexpected name: ${name}`);
  return `"${name}"`;
}

/** Parses `id, lines:order_items!inner(sku)` into a tree of columns and relations. */
function parseSelect(text) {
  const tokens = text.replace(/\s/g, "").match(/[(),]|[^(),]+/g) ?? [];
  let at = 0;
  const readList = () => {
    const nodes = [];
    while (at < tokens.length) {
      const token = tokens[at++];
      if (token === ")") break;
      if (token === ",") continue;
      if (tokens[at] !== "(") {
        nodes.push({ column: token });
        continue;
      }
      at++;
      const [, alias, table, hint] = token.match(/^(?:(\w+):)?(\w+)(?:!(\w+))?$/);
      nodes.push({ name: alias ?? table, table, inner: hint === "inner", children: readList() });
    }
    return nodes;
  };
  return readList();
}

function compile({ table, nodes, alias, query, params, path = [] }) {
  const columns = [];
  const where = [];
  let order = "";

  for (const node of nodes) {
    if (node.column) {
      columns.push(node.column === "*" ? `${alias}.*` : `${alias}.${ident(node.column)}`);
      continue;
    }
    const child = `${alias}_${node.name}`;
    const parent = RELATIONS.find(([from, , to]) => from === table && to === node.table);
    const children = RELATIONS.find(([from, , to]) => from === node.table && to === table);
    if (!parent && !children) throw new Error(`No relation between ${table} and ${node.table}`);

    const link = parent ? `${child}.id = ${alias}.${parent[1]}` : `${child}.${children[1]} = ${alias}.id`;
    const sub = compile({ table: node.table, nodes: node.children, alias: child, query, params, path: [...path, node.name] });
    const inner = `select ${sub.columns.join(", ")} from public.${ident(node.table)} ${child} where ${[link, ...sub.where].join(" and ")} ${sub.order}`;
    const shape = parent ? "row_to_json(x)" : "coalesce(json_agg(x), '[]')";
    columns.push(`(select ${shape} from (${inner}) x) as ${ident(node.name)}`);
    if (node.inner) where.push(`exists (${inner})`);
  }

  const prefix = path.map((name) => `${name}.`).join("");
  for (const [key, value] of query) {
    if (!key.startsWith(prefix)) continue;
    const name = key.slice(prefix.length);
    if (name.includes(".") || NOT_FILTERS.has(name)) continue;
    if (name === "order") {
      const terms = value.split(",").map((term) => {
        const [column, direction] = term.split(".");
        return `${alias}.${ident(column)} ${direction === "desc" ? "desc" : "asc"}`;
      });
      order = `order by ${terms.join(", ")}`;
      continue;
    }
    const [, operator, operand] = value.match(/^(\w+)\.(.*)$/s);
    if (operator === "eq") {
      params.push(operand);
      where.push(`${alias}.${ident(name)}::text = $${params.length}`);
    } else if (operator === "in") {
      params.push(operand.slice(1, -1).split(",").map((item) => item.replace(/^"|"$/g, "")));
      where.push(`${alias}.${ident(name)}::text = any($${params.length}::text[])`);
    } else {
      throw new Error(`The demo does not support the "${operator}" filter`);
    }
  }
  return { columns, where, order };
}

async function callFunction(tx, name, args) {
  const names = Object.keys(args);
  const values = names.map((key) => (args[key] !== null && typeof args[key] === "object" ? JSON.stringify(args[key]) : args[key]));
  const list = names.map((key, index) => `${ident(key)} => $${index + 1}`).join(", ");
  const { rows } = await tx.query(`select to_jsonb(public.${ident(name)}(${list})) as result`, values);
  return [200, rows[0].result];
}

async function update(tx, table, query, body) {
  const keys = Object.keys(body);
  const params = keys.map((key) => body[key]);
  const { where } = compile({ table, nodes: [], alias: "t", query, params });
  if (!where.length) throw new Error("Refusing to update a whole table");
  const changes = keys.map((key, index) => `${ident(key)} = $${index + 1}`).join(", ");
  await tx.query(`update public.${ident(table)} t set ${changes} where ${where.join(" and ")}`, params);
  return [204, null];
}

async function select(tx, table, query, headers) {
  const params = [];
  const parts = compile({ table, nodes: parseSelect(query.get("select") ?? "*"), alias: "t", query, params });
  const source = `from public.${ident(table)} t ${parts.where.length ? `where ${parts.where.join(" and ")}` : ""}`;
  const page = ["limit", "offset"].filter((key) => query.has(key)).map((key) => `${key} ${Number(query.get(key))}`).join(" ");
  const { rows: [{ result }] } = await tx.query(
    `select coalesce(json_agg(x), '[]') as result from (select ${parts.columns.join(", ")} ${source} ${parts.order} ${page}) x`,
    params,
  );

  const extra = {};
  if (headers.prefer?.includes("count=exact")) {
    const { rows: [{ total }] } = await tx.query(`select count(*)::int as total ${source}`, params);
    extra["Content-Range"] = `${result.length ? `0-${result.length - 1}` : "*"}/${total}`;
  }
  if (headers.accept?.includes("vnd.pgrst.object")) {
    return result.length === 1
      ? [200, result[0], extra]
      : [406, { code: "PGRST116", message: "Expected one row", details: `The result contains ${result.length} rows` }, extra];
  }
  return [200, result, extra];
}

export function createRest(db) {
  return ({ method, path, query, body, headers, claims }) =>
    db.transaction(async (tx) => {
      await tx.query("select set_config('request.jwt.claim.sub', $1, true)", [claims?.sub ?? ""]);
      await tx.exec(`set local role ${claims ? "authenticated" : "anon"}`);
      if (path.startsWith("/rpc/")) return callFunction(tx, path.slice(5), body);
      const table = path.slice(1);
      if (method === "PATCH") return update(tx, table, query, body);
      if (method === "GET" || method === "HEAD") return select(tx, table, query, headers);
      throw new Error(`The demo does not support ${method} on tables`);
    });
}
