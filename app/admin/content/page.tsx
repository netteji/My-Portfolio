import { getAdminContent, isSupabaseConfigured } from "@/lib/supabase/content";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AdminEditor } from "@/components/admin/admin-editor";

export default async function ContentPage() {
  if (!isSupabaseConfigured()) redirect("/admin/login");
  const [row, supabase] = await Promise.all([getAdminContent(), createClient()]);
  const { data: { user } } = await supabase.auth.getUser();
  return <AdminEditor initialRow={row} email={user?.email ?? "Admin"} />;
}
