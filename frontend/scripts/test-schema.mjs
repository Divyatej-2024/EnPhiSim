import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';

// Local PostgreSQL engine with a minimal equivalent of the Supabase Auth roles.
// No network, no live users or production records.
const db = new PGlite();
try {
  await db.exec(`
    create role anon;
    create role authenticated;
    create schema auth;
    create table auth.users (id uuid primary key);
    create function auth.uid() returns uuid language sql stable
      as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema auth to authenticated;
    grant execute on function auth.uid() to authenticated;
    insert into auth.users values ('00000000-0000-4000-8000-000000000001'), ('00000000-0000-4000-8000-000000000002');
  `);
  const sql = await readFile(new URL('../../supabase/migrations/20261217210947_enphisim_training_progress.sql', import.meta.url),'utf8');
  await db.exec(sql);
  const first = '00000000-0000-4000-8000-000000000001';
  const second = '00000000-0000-4000-8000-000000000002';
  const asUser = async (id) => {
    await db.exec('reset role; set role authenticated');
    await db.query("select set_config('request.jwt.claim.sub', $1, false)",[id]);
  };
  const insert = (id, lesson, answer) => db.query('insert into public.enphisim_training_progress(user_id,lesson_id,answer_index) values ($1,$2,$3)',[id,lesson,answer]);
  await asUser(first);
  await insert(first,1,0);
  await insert(first,2,0);
  assert.deepEqual((await db.query('select lesson_id,is_correct from public.enphisim_training_progress order by lesson_id')).rows,
    [{lesson_id:1,is_correct:true},{lesson_id:2,is_correct:false}]);
  await assert.rejects(insert(second,3,2), /row-level security/);
  await assert.rejects(insert(first,40,0), /check constraint/);
  await db.exec('reset role');
  const migrations=new URL('../../supabase/migrations/',import.meta.url);
  const extension=(await readdir(migrations)).find(name=>name.endsWith('_expand_training_curriculum.sql'));
  assert.ok(extension,'Expansion migration required');
  await db.exec(await readFile(new URL(extension,migrations),'utf8'));
  await asUser(first);
  assert.deepEqual((await db.query('select lesson_id,is_correct from public.enphisim_training_progress order by lesson_id')).rows,[{lesson_id:1,is_correct:true},{lesson_id:2,is_correct:false}]);
  await assert.rejects(insert(first,127,0), /check constraint/);
  await insert(first,40,0);
  assert.equal((await db.query('select is_correct from public.enphisim_training_progress where lesson_id=40')).rows[0].is_correct,true);
  await db.query('delete from public.enphisim_training_progress where lesson_id=40');
  await assert.rejects(insert(first,3,3), /check constraint/);
  await assert.rejects(db.query('update public.enphisim_training_progress set user_id=$1 where lesson_id=1',[second]), /row-level security/);
  await asUser(second);
  assert.equal((await db.query('select * from public.enphisim_training_progress')).rows.length,0);
  assert.equal((await db.query('update public.enphisim_training_progress set answer_index=2 returning lesson_id')).rows.length,0);
  assert.equal((await db.query('delete from public.enphisim_training_progress returning lesson_id')).rows.length,0);
  await insert(second,1,1);
  await asUser(first);
  await db.query('insert into public.enphisim_training_progress(user_id,lesson_id,answer_index) values ($1,2,1) on conflict (user_id,course_version,lesson_id) do update set answer_index=excluded.answer_index',[first]);
  assert.equal((await db.query('select is_correct from public.enphisim_training_progress where lesson_id=2')).rows[0].is_correct,true);
  assert.equal((await db.query('delete from public.enphisim_training_progress returning lesson_id')).rows.length,2);
  await asUser(second);
  assert.equal((await db.query('select * from public.enphisim_training_progress')).rows.length,1);
  await asUser(first);
  await assert.rejects(db.query('insert into public.enphisim_training_progress(user_id,lesson_id,answer_index,is_correct) values ($1,3,0,true)',[first]), {code:'428C9'});
  // Verify the generated answer key for all 126 lessons, not only two examples.
  await db.query('insert into public.enphisim_training_progress(user_id,lesson_id,answer_index) select $1, n, (n-1)%3 from generate_series(1,126) n',[first]);
  assert.equal((await db.query('select count(*)::int as n from public.enphisim_training_progress where is_correct')).rows[0].n,126);
  await asUser('');
  assert.equal((await db.query('select * from public.enphisim_training_progress')).rows.length,0);
  await assert.rejects(insert(first,1,0), /row-level security/);
  await db.exec('reset role; set role anon');
  await assert.rejects(db.query('select * from public.enphisim_training_progress'),/permission denied/);
  await assert.rejects(insert(first,1,0),/permission denied/);
  console.log('PASS: migration, private reads/writes/deletes, anti-reassignment, checks, generated accuracy and upsert.');
} finally { await db.close(); }
