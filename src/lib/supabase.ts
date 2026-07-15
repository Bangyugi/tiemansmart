import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    "⚠️ Biến môi trường Supabase chưa được cấu hình. Client sẽ khởi tạo với giá trị trống."
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
