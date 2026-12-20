-- Every collection the app stores lives in this one table. Read and written only by the
-- Postgres provider of dbAdapter (src/adapters/db/providers/postgres.ts).
-- No schema is named here: the tables go where the connection's search_path points.
create table cl_records (
  collection text not null,
  id text not null,
  data jsonb not null default '{}'::jsonb,
  seq bigint generated always as identity,
  primary key (collection, id)
);

create index cl_records_collection_seq on cl_records (collection, seq);
