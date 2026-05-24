import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { ArrowLeft, Pencil } from 'lucide-react'
import { QUESTION_TYPES } from '@/lib/types'

export default async function QuestionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const { data: question, error } = await supabase
    .from('questions')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !question) {
    notFound()
  }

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
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <Button asChild variant="ghost">
          <Link href="/dashboard/questoes">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar
          </Link>
        </Button>
        <Button asChild>
          <Link href={`/dashboard/questoes/${question.id}/editar`}>
            <Pencil className="mr-2 h-4 w-4" />
            Editar
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap gap-2 mb-2">
            <Badge variant="secondary">{getTypeLabel(question.type)}</Badge>
            <Badge className={getDifficultyColor(question.difficulty)}>
              {getDifficultyLabel(question.difficulty)}
            </Badge>
          </div>
          <CardTitle className="text-2xl">{question.title}</CardTitle>
          <CardDescription>
            {question.subject} - {question.grade}
            {question.topic && ` | ${question.topic}`}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="font-semibold mb-2">Enunciado</h3>
            <p className="whitespace-pre-wrap text-muted-foreground">
              {question.content}
            </p>
          </div>

          {question.type === 'multiple_choice' && question.options && (
            <div>
              <h3 className="font-semibold mb-2">Alternativas</h3>
              <ul className="space-y-2">
                {(question.options as string[]).map((option, index) => (
                  <li
                    key={index}
                    className={`p-3 rounded-lg ${question.correct_answer?.toUpperCase() === String.fromCharCode(65 + index)
                      ? 'bg-green-50 border border-green-200'
                      : 'bg-muted'
                      }`}
                  >
                    <span className="font-medium">{String.fromCharCode(65 + index)})</span> {option}
                    {question.correct_answer?.toUpperCase() === String.fromCharCode(65 + index) && (
                      <Badge className="ml-2 bg-green-100 text-green-800">Correta</Badge>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {question.type === 'true_false' && question.correct_answer && (
            <div>
              <h3 className="font-semibold mb-2">Resposta Correta</h3>
              <Badge className="bg-green-100 text-green-800">{question.correct_answer}</Badge>
            </div>
          )}

          {question.type === 'fill_blank' && question.correct_answer && (
            <div>
              <h3 className="font-semibold mb-2">Resposta Esperada</h3>
              <p className="p-3 bg-green-50 border border-green-200 rounded-lg">
                {question.correct_answer}
              </p>
            </div>
          )}

          <div className="pt-4 border-t text-sm text-muted-foreground">
            Criada em: {new Date(question.created_at).toLocaleDateString('pt-BR', {
              day: '2-digit',
              month: 'long',
              year: 'numeric',
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
