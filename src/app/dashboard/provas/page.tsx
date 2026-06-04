import { auth } from '@/auth'
import prisma from '@/lib/prisma'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'
import { PlusCircle, BookOpen, Calendar, FileDown } from 'lucide-react'
import { DeleteExamButton } from '@/components/delete-exam-button'
import { redirect } from 'next/navigation'

export default async function ExamsPage() {
  const session = await auth()
  if (!session?.user) redirect('/auth/login')

  const exams = await prisma.exam.findMany({
    where: { user_id: session.user.id },
    include: {
      _count: {
        select: { examQuestions: true }
      }
    },
    orderBy: { created_at: 'desc' }
  })

  const formatDate = (dateValue?: Date | null) => {
    if (!dateValue) return null
    return new Date(dateValue).toLocaleDateString('pt-BR')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Minhas Provas</h1>
          <p className="text-muted-foreground mt-1">
            Gerencie suas provas e atividades
          </p>
        </div>
        <Button asChild>
          <Link href="/dashboard/provas/nova">
            <PlusCircle className="mr-2 h-4 w-4" />
            Nova Prova
          </Link>
        </Button>
      </div>

      {exams && exams.length > 0 ? (
        <div className="grid gap-4">
          {exams.map((exam) => (
            <Card key={exam.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-lg">{exam.title}</CardTitle>
                    <CardDescription className="mt-1">
                      {exam.subject} - {exam.grade}
                      {exam.class_name && ` | ${exam.class_name}`}
                    </CardDescription>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/dashboard/provas/${exam.id}`}>
                        Ver
                      </Link>
                    </Button>
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/dashboard/provas/${exam.id}/editar`}>
                        Editar
                      </Link>
                    </Button>
                    <DeleteExamButton examId={exam.id} />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {exam.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                    {exam.description}
                  </p>
                )}
                <div className="flex flex-wrap items-center gap-3">
                  <Badge variant="secondary">
                    {exam._count.examQuestions} questões
                  </Badge>
                  {exam.exam_date && (
                    <div className="flex items-center gap-1 text-sm text-muted-foreground">
                      <Calendar className="h-4 w-4" />
                      {formatDate(exam.exam_date)}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-10">
            <BookOpen className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="font-semibold text-lg mb-2">Nenhuma prova ainda</h3>
            <p className="text-muted-foreground text-center mb-4">
              Comece criando sua primeira prova selecionando questões do seu banco.
            </p>
            <Button asChild>
              <Link href="/dashboard/provas/nova">
                <PlusCircle className="mr-2 h-4 w-4" />
                Criar Primeira Prova
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
