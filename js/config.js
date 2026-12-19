// Supabase connection for "Publish a scholarship" and the community list.
// Find both values in Supabase > Project Settings > API (or "API Keys").
// The publishable / anon key is meant to be public: the database rules in
// supabase/setup.sql decide what it can do. Never put the secret /
// service_role key here.
window.SCHOLARLETGO_DB = {
  url: 'https://supabase.com/dashboard/project/xnomclsewinsamufjzmy/settings/api-keys',  // e.g. 'https://abcdefghijkl.supabase.co'
  key: 'sb_publishable_DfnwlwFbgh3evBzklkD1aw_v-fHBmJd'   // the publishable key (sb_publishable_...) or the legacy anon key
};
