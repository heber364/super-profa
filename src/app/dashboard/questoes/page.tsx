import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'
import { PlusCircle, FileText, Search } from 'lucide-react'
import { QuestionsFilter } from '@/components/questions-filter'
import { DeleteQuestionButton } from '@/components/delete-question-button'
import { QUESTION_TYPES } from '@/lib/types'

export default async function QuestionsPage({
  searchParams,
}: {
  searchParams: Promise<{ subject?: string; grade?: string; type?: string; search?: string }>
}) {
  const params = await searchParams
  const supabase = await createClient()

  let query = supabase
    .from('questions')
    .select('*')
    .order('created_at', { ascending: false })

  if (params.subject) {
    query = query.eq('subject', params.subject)
  }
  if (params.grade) {
    query = query.eq('grade', params.grade)
  }
  if (params.type) {
    query = query.eq('type', params.type)
  }
  if (params.search) {
    query = query.or(`title.ilike.%${params.search}%,content.ilike.%${params.search}%`)
  }

  const { data: questions } = await query

  const getTypeLabel = (type: string) => {
    return QUESTION_TYPES.find(t => t.value === type)?.label || type
  }

  const getDifficultyColor = (difficulty?: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-800'
      case 'medium': return 'bg-yellow-100 text-yellow-800'
      case 'hard': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getDifficultyLabel = (difficulty?: string) => {
    switch (difficulty) {
      case 'easy': return 'Fácil'
      case 'medium': return 'Médio'
      case 'hard': return 'Difícil'
      default: return 'N/A'
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Minhas Questões</h1>
          <p className="text-muted-foreground mt-1">
            Gerencie seu banco de questões
          </p>
        </div>
        <Button asChild>
          <Link href="/dashboard/questoes/nova">
            <PlusCircle className="mr-2 h-4 w-4" />
            Nova Questão
          </Link>
        </Button>
      </div>

      <QuestionsFilter />

      {questions && questions.length > 0 ? (
        <div className="grid gap-4">
          {questions.map((question) => (
            <Card key={question.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-lg">{question.title}</CardTitle>
                    <CardDescription className="mt-1">
                      {question.subject} - {question.grade}
                      {question.topic && ` | ${question.topic}`}
                    </CardDescription>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/dashboard/questoes/${question.id}`}>
                        Ver
                      </Link>
                    </Button>
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/dashboard/questoes/${question.id}/editar`}>
                        Editar
                      </Link>
                    </Button>
                    <DeleteQuestionButton questionId={question.id} />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                  {question.content}
                </p>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary">
                    {getTypeLabel(question.type)}
                  </Badge>
                  <Badge className={getDifficultyColor(question.difficulty)}>
                    {getDifficultyLabel(question.difficulty)}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-10">
            {params.search || params.subject || params.grade || params.type ? (
              <>
                <Search className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="font-semibold text-lg mb-2">Nenhuma questão encontrada</h3>
                <p className="text-muted-foreground text-center mb-4">
                  Tente ajustar os filtros ou termo de busca.
                </p>
                <Button asChild variant="outline">
                  <Link href="/dashboard/questoes">Limpar filtros</Link>
                </Button>
              </>
            ) : (
              <>
                <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="font-semibold text-lg mb-2">Nenhuma questão ainda</h3>
                <p className="text-muted-foreground text-center mb-4">
                  Comece criando sua primeira questão.
                </p>
                <Button asChild>
                  <Link href="/dashboard/questoes/nova">
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Criar Primeira Questão
                  </Link>
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
