import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { FileText, BookOpen, PlusCircle, TrendingUp } from 'lucide-react'

export default async function DashboardPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  console.log(user);

  const { count: questionsCount } = await supabase
    .from('questions')
    .select('*', { count: 'exact', head: true })

  const { count: examsCount } = await supabase
    .from('exams')
    .select('*', { count: 'exact', head: true })

  const { data: recentQuestions } = await supabase
    .from('questions')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(5)

  const userName = user?.user_metadata?.name || 'Professor(a)'

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-balance">Olá, {userName}!</h1>
        <p className="text-muted-foreground mt-1">
          Bem-vindo(a) ao seu painel de gerenciamento de questões e provas.
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total de Questões</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{questionsCount || 0}</div>
            <p className="text-xs text-muted-foreground">
              questões cadastradas
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total de Provas</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{examsCount || 0}</div>
            <p className="text-xs text-muted-foreground">
              provas criadas
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Ação Rápida</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link href="/dashboard/questoes/nova">
                <PlusCircle className="mr-2 h-4 w-4" />
                Nova Questão
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Criar Nova Prova</CardTitle>
            <CardDescription>
              Monte uma prova selecionando questões do seu banco
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline" className="w-full">
              <Link href="/dashboard/provas/nova">
                <BookOpen className="mr-2 h-4 w-4" />
                Montar Prova
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Banco de Questões</CardTitle>
            <CardDescription>
              Visualize e gerencie todas as suas questões
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline" className="w-full">
              <Link href="/dashboard/questoes">
                <FileText className="mr-2 h-4 w-4" />
                Ver Questões
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Recent Questions */}
      {recentQuestions && recentQuestions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Questões Recentes</CardTitle>
            <CardDescription>
              Suas últimas questões cadastradas
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentQuestions.map((question) => (
                <div
                  key={question.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{question.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {question.subject} - {question.grade}
                    </p>
                  </div>
                  <Button asChild variant="ghost" size="sm">
                    <Link href={`/dashboard/questoes/${question.id}`}>
                      Ver
                    </Link>
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Empty state */}
      {(!recentQuestions || recentQuestions.length === 0) && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-10">
            <FileText className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="font-semibold text-lg mb-2">Nenhuma questão ainda</h3>
            <p className="text-muted-foreground text-center mb-4">
              Comece criando sua primeira questão para montar suas provas.
            </p>
            <Button asChild>
              <Link href="/dashboard/questoes/nova">
                <PlusCircle className="mr-2 h-4 w-4" />
                Criar Primeira Questão
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
