/*
 * Macororó 16|17 — runtime configuration
 * Fill these in to route "Agendar visita" leads. All are optional:
 *  - whatsapp:  sales number in international format, digits only (e.g. "5917XXXXXXX").
 *               When set, the form opens WhatsApp with the visit request pre-written.
 *  - supabaseUrl / supabaseAnonKey: when set, every lead is also stored in the
 *               `leads` table (see supabase/leads.sql). The anon key is public by design;
 *               the table's RLS policy only allows inserts.
 * With nothing configured, the form copies the message and opens an Instagram DM
 * to @grupo.macororo.
 */
window.MACORORO_CONFIG = {
  whatsapp: "",
  supabaseUrl: "",
  supabaseAnonKey: "",
  instagram: "grupo.macororo",
};
