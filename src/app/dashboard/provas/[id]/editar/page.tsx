'use client'

import { useState, useEffect, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { updateExamAction, getExamAction } from '@/actions/provas'
import { getQuestionsAction } from '@/actions/questoes'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { SUBJECTS, GRADES, QUESTION_TYPES, type Question } from '@/lib/types'
import { Loader2, Search, GripVertical, X, ArrowLeft, Plus } from 'lucide-react'
import { CreateQuestionModal } from '@/components/dashboard/create-question-modal'
import Link from 'next/link'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

function SortableQuestionItem({ question, index, onRemove, getTypeLabel }: any) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: question.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center gap-3 p-3 bg-muted rounded-lg"
    >
      <div {...attributes} {...listeners} className="cursor-grab hover:text-primary transition-colors p-1">
        <GripVertical className="h-4 w-4 text-muted-foreground" />
      </div>
      <span className="font-medium text-sm w-6">{index + 1}.</span>
      <div className="flex-1 min-w-0">
        <p className="font-medium truncate">{question.title}</p>
        <p className="text-sm text-muted-foreground">
          {question.subject} - {getTypeLabel(question.type)}
        </p>
      </div>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={() => onRemove(question.id)}
      >
        <X className="h-4 w-4" />
      </Button>
    </div>
  )
}

export default function EditExamPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [error, setError] = useState('')
  const [examId, setExamId] = useState('')
  const [questions, setQuestions] = useState<Question[]>([])
  const [selectedQuestions, setSelectedQuestions] = useState<Question[]>([])
  const [filterSubject, setFilterSubject] = useState('all')
  const [filterGrade, setFilterGrade] = useState('all')
  const [filterType, setFilterType] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  const [formData, setFormData] = useState({
    title: '',
    subject: '',
    grade: '',
    description: '',
    instructions: '',
  })

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  useEffect(() => {
    const fetchData = async () => {
      const { id } = await params
      setExamId(id)

      const { data: exam, error: examError } = await getExamAction(id)

      if (examError || !exam) {
        router.push('/dashboard/provas')
        return
      }

      setFormData({
        title: exam.title,
        subject: exam.subject,
        grade: exam.grade,
        description: exam.description || '',
        instructions: exam.instructions || '',
      })

      const sortedExamQuestions = exam.examQuestions?.sort((a: any, b: any) => a.order_index - b.order_index) || []
      setSelectedQuestions(sortedExamQuestions.map((eq: any) => eq.question))

      const { data: allQuestions } = await getQuestionsAction()

      if (allQuestions) {
        setQuestions(allQuestions as unknown as Question[])
      }

      setFetching(false)
    }

    fetchData()
  }, [params, router])

  const filteredQuestions = questions.filter((q) => {
    const matchSubject = filterSubject === 'all' || q.subject === filterSubject
    const matchGrade = filterGrade === 'all' || q.grade === filterGrade
    const matchType = filterType === 'all' || q.type === filterType
    const matchSearch = !searchTerm ||
      q.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      q.content.toLowerCase().includes(searchTerm.toLowerCase())
    const notSelected = !selectedQuestions.find(sq => sq.id === q.id)
    return matchSubject && matchGrade && matchType && matchSearch && notSelected
  })

  const handleAddQuestion = (question: Question) => {
    setSelectedQuestions([...selectedQuestions, question])
  }

  const handleNewQuestionCreated = (question: Question) => {
    setQuestions((prev) => [question, ...prev])
    setSelectedQuestions((prev) => [...prev, question])
  }

  const removeQuestion = (questionId: string) => {
    setSelectedQuestions(selectedQuestions.filter(q => q.id !== questionId))
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (over && active.id !== over.id) {
      setSelectedQuestions((items) => {
        const oldIndex = items.findIndex(item => item.id === active.id)
        const newIndex = items.findIndex(item => item.id === over.id)
        return arrayMove(items, oldIndex, newIndex)
      })
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (selectedQuestions.length === 0) {
      setError('Adicione pelo menos uma questão à prova')
      return
    }

    setError('')

    const examData = {
      title: formData.title,
      subject: formData.subject,
      grade: formData.grade,
      description: formData.description || null,
      instructions: formData.instructions || null,
    }

    const questionIds = selectedQuestions.map(q => q.id)

    startTransition(async () => {
      const result = await updateExamAction(examId, examData, questionIds)
      if (result?.error) {
        setError(result.error)
      } else {
        router.push(`/dashboard/provas/${examId}`)
      }
    })
  }

  const getTypeLabel = (type: string) => {
    return QUESTION_TYPES.find(t => t.value === type)?.label || type
  }

  if (fetching) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <Button asChild variant="ghost">
        <Link href={`/dashboard/provas/${examId}`}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar
        </Link>
      </Button>

      <div>
        <h1 className="text-3xl font-bold">Editar Prova</h1>
        <p className="text-muted-foreground mt-1">
          Atualize as informações e questões da prova
        </p>
      </div>

      {error && (
        <div className="p-3 text-sm text-destructive bg-destructive/10 rounded-md">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Informações da Prova</CardTitle>
              <CardDescription>
                Atualize os dados básicos da prova
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Título da Prova *</Label>
                <Input
                  id="title"
                  placeholder="Ex: Prova de Português - 1º Bimestre"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Disciplina *</Label>
                  <Select
                    value={formData.subject}
                    onValueChange={(value) => {
                      setFormData({ ...formData, subject: value })
                      setFilterSubject(value)
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      {SUBJECTS.map((subject) => (
                        <SelectItem key={subject} value={subject}>
                          {subject}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Série *</Label>
                  <Select
                    value={formData.grade}
                    onValueChange={(value) => {
                      setFormData({ ...formData, grade: value })
                      setFilterGrade(value)
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione" />
                    </SelectTrigger>
                    <SelectContent>
                      {GRADES.map((grade) => (
                        <SelectItem key={grade} value={grade}>
                          {grade}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Descrição</Label>
                <Textarea
                  id="description"
                  placeholder="Descrição opcional da prova..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={2}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="instructions">Instruções para o aluno</Label>
                <Textarea
                  id="instructions"
                  placeholder="Ex: Leia atentamente cada questão antes de responder..."
                  value={formData.instructions}
                  onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Questões da Prova ({selectedQuestions.length})</CardTitle>
              <CardDescription>
                Arraste para reordenar ou remova questões
              </CardDescription>
            </CardHeader>
            <CardContent>
              {selectedQuestions.length > 0 ? (
                <ScrollArea className="h-[300px]">
                  <DndContext 
                    sensors={sensors}
                    collisionDetection={closestCenter}
                    onDragEnd={handleDragEnd}
                  >
                    <SortableContext 
                      items={selectedQuestions.map(q => q.id)}
                      strategy={verticalListSortingStrategy}
                    >
                      <div className="space-y-2 pr-4">
                        {selectedQuestions.map((question, index) => (
                          <SortableQuestionItem
                            key={question.id}
                            question={question}
                            index={index}
                            onRemove={removeQuestion}
                            getTypeLabel={getTypeLabel}
                          />
                        ))}
                      </div>
                    </SortableContext>
                  </DndContext>
                </ScrollArea>
              ) : (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <p className="text-muted-foreground">
                    Selecione questões do banco abaixo
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Banco de Questões</CardTitle>
            <CardDescription>
              Adicione mais questões à prova
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-3 items-end">
              <div className="relative flex-1 w-full space-y-1">
                <Label>Buscar</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Termo da questão..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9"
                  />
                </div>
              </div>
              <div className="space-y-1 w-full sm:w-40 shrink-0">
                <Label>Disciplina</Label>
                <Select value={filterSubject} onValueChange={setFilterSubject}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Disciplina" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todas</SelectItem>
                    {SUBJECTS.map((s) => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-1 w-full sm:w-32 shrink-0">
                <Label>Série</Label>
                <Select value={filterGrade} onValueChange={setFilterGrade}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Série" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todas</SelectItem>
                    {GRADES.map((g) => (
                      <SelectItem key={g} value={g}>{g}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-1 w-full sm:w-40 shrink-0">
                <Label>Tipo de Questão</Label>
                <Select value={filterType} onValueChange={setFilterType}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos</SelectItem>
                    {QUESTION_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="mb-0">
                <CreateQuestionModal onSuccess={handleNewQuestionCreated}>
                <Button type="button" variant="default" className="w-full sm:w-auto shrink-0">
                  <Plus className="mr-2 h-4 w-4" />
                  Nova Questão
                </Button>
              </CreateQuestionModal>
              </div>
            </div>

            {filteredQuestions.length > 0 ? (
              <ScrollArea className="h-[300px]">
                <div className="space-y-2 pr-4">
                  {filteredQuestions.map((question) => (
                    <div
                      key={question.id}
                      className="flex items-start gap-3 p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <Checkbox
                        id={`question-${question.id}`}
                        onCheckedChange={(checked) => {
                          if (checked) handleAddQuestion(question)
                        }}
                      />
                      <label
                        htmlFor={`question-${question.id}`}
                        className="flex-1 cursor-pointer"
                      >
                        <p className="font-medium">{question.title}</p>
                        <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                          {question.content}
                        </p>
                        <div className="flex gap-2 mt-2">
                          <Badge variant="outline" className="text-xs">
                            {question.subject}
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            {question.grade}
                          </Badge>
                          <Badge variant="secondary" className="text-xs">
                            {getTypeLabel(question.type)}
                          </Badge>
                        </div>
                      </label>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <Search className="h-8 w-8 text-muted-foreground mb-2" />
                <p className="text-muted-foreground">
                  Nenhuma questão disponível para adicionar
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="flex gap-4 mt-6">
          <Button type="button" variant="outline" onClick={() => router.back()}>
            Cancelar
          </Button>
          <Button type="submit" disabled={isPending || selectedQuestions.length === 0}>
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Salvar Alterações
          </Button>
        </div>
      </form>
    </div>
  )
}
