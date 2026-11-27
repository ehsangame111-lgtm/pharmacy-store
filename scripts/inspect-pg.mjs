import pg from 'pg';

const client = new pg.Client({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }
});

async function main() {
  await client.connect();
  const res = await client.query(`
    SELECT schemaname, tablename, tableowner 
    FROM pg_catalog.pg_tables 
    WHERE schemaname NOT IN ('pg_catalog', 'information_schema')
    ORDER BY schemaname, tablename;
  `);
  console.log('Tables:', res.rows);

  const schemas = await client.query(`SELECT schema_name FROM information_schema.schemata;`);
  console.log('Schemas:', schemas.rows.map(r => r.schema_name));

  await client.end();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
