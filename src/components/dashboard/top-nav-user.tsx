import { auth } from '@/auth'

export async function TopNavUser() {
  const session = await auth()
  const userName = session?.user?.name

  if (!userName) return null

  return (
    <div className="flex items-center gap-3 text-sm font-medium">
      <span className="text-muted-foreground">
        Olá, <span className="text-foreground">{userName}</span>
      </span>
    </div>
  )
}
