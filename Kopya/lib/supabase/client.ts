import { createClient } from '@supabase/supabase-js';

// .env dosyasını baypas edip doğrudan değerleri buraya yapıştırıyoruz (TEST İÇİN!)
const supabaseUrl = 'https://mnjgzqnxhoavrzvrinja.supabase.co';
const supabaseAnonKey = 'sb_publishable_BlpKsnal3YQKEzVOR38OFA_EF0mJ9eO';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  realtime: {
    params: { eventsPerSecond: 10 },
  },
});