import { DashboardShell } from '@/components/dashboard/dashboard-shell'
import { TopNavUser } from '@/components/dashboard/top-nav-user'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <DashboardShell topNavUser={<TopNavUser />}>
      {children}
    </DashboardShell>
  )
}
