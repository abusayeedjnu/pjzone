"use strict";
// The publishable key is safe to expose; Row Level Security protects the data.
const db = window.supabase.createClient(
  "https://oyojyggdeyulhkbccozt.supabase.co",
  "sb_publishable_-7Wy4bccQ11DuhMa_0gTzg_j_t4vfHd"
);
const fromRow = row => ({id: row.id, name: row.name, category: row.category, art: row.art, price: row.price,
  old: row.old_price || 0, bg: row.background, image: row.image || "", status: row.status});
