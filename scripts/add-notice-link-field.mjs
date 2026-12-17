// お知らせ（posts）に「クリックしたときに開くページ（link_url）」の入力欄を追加するSQLを出力する
// 使い方: node scripts/add-notice-link-field.mjs > notice-link.sql
// ※ 一度だけ実行する（列が既にある場合は ALTER TABLE がエラーになり、以降は実行されない）
const COLLECTION = "(SELECT id FROM _emdash_collections WHERE slug = 'posts')";

console.log(`ALTER TABLE ec_posts ADD COLUMN link_url TEXT;
UPDATE _emdash_fields SET sort_order = sort_order + 1 WHERE collection_id = ${COLLECTION} AND sort_order >= 1;
INSERT INTO _emdash_fields (id, collection_id, slug, label, type, column_type, required, "unique", sort_order, searchable, translatable)
VALUES ('01M5W987FJNOT1CE11NK000001', ${COLLECTION}, 'link_url', 'クリックしたときに開くページ（URL）', 'string', 'TEXT', 0, 0, 1, 0, 1);`);
