import prisma from '@/lib/prisma'
import { notFound } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { ArrowLeft, Pencil, FileText } from 'lucide-react'
import { QUESTION_TYPES } from '@/lib/types'
import { ExportButtons } from '@/components/export-buttons'

export default async function ExamDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  
  const exam = await prisma.exam.findUnique({
    where: { id },
    include: {
      examQuestions: {
        include: {
          question: true
        }
      }
    }
  })

  if (!exam) {
    notFound()
  }

  // Ordenar questões e serializar Decimal para Number
  const sortedQuestions = exam.examQuestions?.sort((a: any, b: any) => a.order_index - b.order_index).map((eq: any) => ({
    ...eq,
    points: Number(eq.points)
  })) || []

  // Remover examQuestions original para evitar erro de serialização do Decimal
  const { examQuestions: originalExamQuestions, ...safeExamData } = exam

  const getTypeLabel = (type: string) => {
    return QUESTION_TYPES.find(t => t.value === type)?.label || type
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Button asChild variant="ghost">
          <Link href="/dashboard/provas">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar
          </Link>
        </Button>
        <div className="flex gap-2">
          {/* Note: O ExportButtons pode precisar de ajustes caso a estrutura do exam mude sutilmente (ex: exam_questions vs examQuestions) */}
          <ExportButtons exam={{...safeExamData, exam_questions: sortedQuestions} as any} questions={sortedQuestions as any} />
          <Button asChild>
            <Link href={`/dashboard/provas/${exam.id}/editar`}>
              <Pencil className="mr-2 h-4 w-4" />
              Editar
            </Link>
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="text-2xl">{exam.title}</CardTitle>
              <CardDescription className="mt-1">
                {exam.subject} - {exam.grade}
              </CardDescription>
            </div>
            <Badge variant="secondary">
              <FileText className="mr-1 h-3 w-3" />
              {sortedQuestions.length} questões
            </Badge>
          </div>
        </CardHeader>
        {(exam.description || exam.instructions) && (
          <CardContent className="space-y-4 border-t pt-4">
            {exam.description && (
              <div>
                <h3 className="font-semibold mb-1">Descrição</h3>
                <p className="text-muted-foreground">{exam.description}</p>
              </div>
            )}
            {exam.instructions && (
              <div>
                <h3 className="font-semibold mb-1">Instruções</h3>
                <p className="text-muted-foreground whitespace-pre-wrap">{exam.instructions}</p>
              </div>
            )}
          </CardContent>
        )}
      </Card>

      {/* Prévia da Prova */}
      <Card id="exam-preview">
        <CardHeader>
          <CardTitle>Prévia da Prova</CardTitle>
          <CardDescription>
            Visualize como a prova ficará quando exportada
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {sortedQuestions.length > 0 ? (
            sortedQuestions.map((eq: any, index: number) => (
              <div key={eq.id} className="p-4 border rounded-lg">
                <div className="flex items-start gap-3">
                  <span className="font-bold text-lg">{index + 1}.</span>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="outline" className="text-xs">
                        {getTypeLabel(eq.question.type)}
                      </Badge>
                      {eq.points !== 1 && (
                        <Badge variant="secondary" className="text-xs">
                          {eq.points} pts
                        </Badge>
                      )}
                    </div>
                    <p className="whitespace-pre-wrap mb-3">{eq.question.content}</p>

                    {eq.question.type === 'multiple_choice' && eq.question.options && (
                      <div className="space-y-2 ml-4">
                        {(eq.question.options as string[]).map((option, optIndex) => (
                          <div key={optIndex} className="flex gap-2">
                            <span className="font-medium">
                              {String.fromCharCode(65 + optIndex)})
                            </span>
                            <span>{option}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {eq.question.type === 'true_false' && (
                      <div className="space-y-2 ml-4">
                        <div className="flex gap-2">
                          <span>( )</span>
                          <span>Verdadeiro</span>
                        </div>
                        <div className="flex gap-2">
                          <span>( )</span>
                          <span>Falso</span>
                        </div>
                      </div>
                    )}

                    {eq.question.type === 'fill_blank' && (
                      <div className="ml-4 mt-2">
                        <div className="border-b-2 border-dashed border-muted-foreground w-48 h-6" />
                      </div>
                    )}

                    {eq.question.type === 'essay' && (
                      <div className="ml-4 mt-2 space-y-2">
                        {[1, 2, 3, 4].map((line) => (
                          <div key={line} className="border-b border-muted h-6" />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              Nenhuma questão adicionada a esta prova ainda.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
