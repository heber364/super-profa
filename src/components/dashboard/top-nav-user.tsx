import { createClient } from '@/lib/supabase/server'

export async function TopNavUser() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const userName = user?.user_metadata?.name

  if (!userName) return null

  return (
    <div className="flex items-center gap-3 text-sm font-medium">
      <span className="text-muted-foreground">
        Olá, <span className="text-foreground">{userName}</span>
      </span>
    </div>
  )
}
