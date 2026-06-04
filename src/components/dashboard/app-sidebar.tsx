'use client'

import { useTransition } from 'react'
import { logOutAction } from '@/actions/auth'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar'
import { BookOpen, FileText, Home, LogOut, PlusCircle, UserCircle } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const navigation = [
  { name: 'Início', href: '/dashboard', icon: Home },
  { name: 'Minhas Questões', href: '/dashboard/questoes', icon: FileText },
  { name: 'Minhas Provas', href: '/dashboard/provas', icon: BookOpen },
  { name: 'Nova Questão', href: '/dashboard/questoes/nova', icon: PlusCircle },
  { name: 'Perfil', href: '/dashboard/perfil', icon: UserCircle },
]

export function AppSidebar() {
  const pathname = usePathname()
  const [isPending, startTransition] = useTransition()
  const { setOpenMobile } = useSidebar()

  const handleLogout = () => {
    startTransition(async () => {
      await logOutAction()
    })
  }

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="p-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild tooltip="SuperProfa">
              <Link href="/dashboard">
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                  <BookOpen className="size-5 shrink-0" />
                </div>
                <div className="flex flex-col gap-0.5 leading-none overflow-hidden">
                  <span className="font-semibold text-lg truncate">SuperProfa</span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navigation.map((item) => (
                <SidebarMenuItem key={item.name}>
                  <SidebarMenuButton asChild isActive={pathname === item.href} tooltip={item.name}>
                    <Link href={item.href} onClick={() => setOpenMobile(false)}>
                      <item.icon />
                      <span>{item.name}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton onClick={handleLogout} className="w-full text-muted-foreground" tooltip="Sair">
              <LogOut className={isPending ? 'animate-pulse' : ''} />
              <span>Sair</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
