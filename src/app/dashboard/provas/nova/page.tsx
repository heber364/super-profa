'use client'

import { useState, useEffect, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { createExamAction } from '@/actions/provas'
import { getQuestionsAction } from '@/actions/questoes'
import { getProfileAction } from '@/actions/profile'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Calendar } from '@/components/ui/calendar'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale/pt-BR'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { SUBJECTS, GRADES, QUESTION_TYPES } from '@/lib/types'
import type { Question } from '@/lib/types'
import { Loader2, Search, GripVertical, X, Plus, CalendarIcon } from 'lucide-react'
import { CreateQuestionModal } from '@/components/dashboard/create-question-modal'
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

export default function NewExamPage() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [questions, setQuestions] = useState<Question[]>([])
  const [selectedQuestions, setSelectedQuestions] = useState<string[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [filterSubject, setFilterSubject] = useState('all')
  const [filterGrade, setFilterGrade] = useState('all')
  const [filterType, setFilterType] = useState('all')
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [profileClasses, setProfileClasses] = useState<string[]>([])
  const [profileSubjects, setProfileSubjects] = useState<string[]>([])

  const [formData, setFormData] = useState({
    title: '',
    subject: '',
    grade: '',
    description: '',
    instructions: '',
    schoolName: '',
    teacherName: '',
    className: '',
    examDate: undefined as Date | undefined,
  })

  useEffect(() => {
    loadQuestions()
    getProfileAction().then(({ data }) => {
      if (data) {
        setProfileClasses(data.classes || [])
        setProfileSubjects(data.favoriteSubjects || [])
        setFormData(prev => {
          const subject = prev.subject || (data.favoriteSubjects?.length === 1 ? data.favoriteSubjects[0] : '')
          const grade = prev.grade || (data.classes?.length === 1 ? data.classes[0] : '')
          if (subject) setFilterSubject(subject)
          if (grade) setFilterGrade(grade)
          
          return {
            ...prev,
            schoolName: prev.schoolName || data.schoolName || '',
            subject,
            grade
          }
        })
      }
    })
  }, [])

  const displaySubjects = profileSubjects.length > 0 ? profileSubjects : SUBJECTS
  const displayGrades = profileClasses.length > 0 ? profileClasses : GRADES

  const loadQuestions = async () => {
    const { data } = await getQuestionsAction()

    if (data) {
      setQuestions(data as unknown as Question[])
    }
  }

  const handleNewQuestionCreated = (question: Question) => {
    // Adiciona a nova questão ao topo do banco local
    setQuestions((prev) => [question, ...prev])
    // Seleciona ela automaticamente
    setSelectedQuestions((prev) => [...prev, question.id])
  }

  const filteredQuestions = questions.filter((q) => {
    const matchesSearch = searchTerm === '' ||
      q.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      q.content.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesSubject = filterSubject === 'all' || q.subject === filterSubject
    const matchesGrade = filterGrade === 'all' || q.grade === filterGrade
    const matchesType = filterType === 'all' || q.type === filterType
    return matchesSearch && matchesSubject && matchesGrade && matchesType
  })

  const toggleQuestion = (questionId: string) => {
    setSelectedQuestions(prev =>
      prev.includes(questionId)
        ? prev.filter(id => id !== questionId)
        : [...prev, questionId]
    )
  }

  const removeQuestion = (questionId: string) => {
    setSelectedQuestions(prev => prev.filter(id => id !== questionId))
  }

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (over && active.id !== over.id) {
      setSelectedQuestions((items) => {
        const oldIndex = items.indexOf(active.id as string)
        const newIndex = items.indexOf(over.id as string)
        return arrayMove(items, oldIndex, newIndex)
      })
    }
  }

  const getSelectedQuestionObjects = () => {
    return selectedQuestions.map(id => questions.find(q => q.id === id)!).filter(Boolean)
  }

  const getTypeLabel = (type: string) => {
    return QUESTION_TYPES.find(t => t.value === type)?.label || type
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (selectedQuestions.length === 0) {
      setError('Selecione pelo menos uma questão para a prova.')
      return
    }

    setError('')

    const examData = {
      title: formData.title,
      subject: formData.subject,
      grade: formData.grade,
      description: formData.description || null,
      instructions: formData.instructions || null,
      schoolName: formData.schoolName || null,
      teacherName: formData.teacherName || null,
      className: formData.className || null,
      examDate: formData.examDate || null,
    }

    startTransition(async () => {
      const result = await createExamAction(examData, selectedQuestions)
      if (result?.error) {
        setError(result.error)
      } else if (result?.examId) {
        router.push(`/dashboard/provas/${result.examId}`)
      }
    })
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Nova Prova</h1>
        <p className="text-muted-foreground mt-1">
          Monte uma prova selecionando questões do seu banco
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="p-3 text-sm text-destructive bg-destructive/10 rounded-md">
            {error}
          </div>
        )}

        {/* Exam Info */}
        <Card>
          <CardHeader>
            <CardTitle>Informações da Prova</CardTitle>
            <CardDescription>
              Dados básicos que aparecerão no cabeçalho
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="title">Título da Prova *</Label>
                <Input
                  id="title"
                  placeholder="Ex: Prova Bimestral de Matemática"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="exam_date">Data da Aplicação</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !formData.examDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {formData.examDate ? format(formData.examDate, "dd 'de' MMMM 'de' yyyy", { locale: ptBR }) : <span>Selecione uma data</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={formData.examDate}
                      onSelect={(date) => setFormData({ ...formData, examDate: date })}
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="subject">Disciplina *</Label>
                <Select
                  value={formData.subject || undefined}
                  onValueChange={(value) => {
                    setFormData((prev) => ({ ...prev, subject: value }))
                    setFilterSubject(value)
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione a disciplina" />
                  </SelectTrigger>
                  <SelectContent>
                    {displaySubjects.map((subject) => (
                      <SelectItem key={subject} value={subject}>
                        {subject}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="grade">Série *</Label>
                <Select
                  value={formData.grade || undefined}
                  onValueChange={(value) => {
                    setFormData((prev) => ({ ...prev, grade: value }))
                    setFilterGrade(value)
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione a série" />
                  </SelectTrigger>
                  <SelectContent>
                    {displayGrades.map((grade) => (
                      <SelectItem key={grade} value={grade}>
                        {grade}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="school_name">Nome da Escola</Label>
                <Input
                  id="school_name"
                  placeholder="Ex: Escola Municipal..."
                  value={formData.schoolName}
                  onChange={(e) => setFormData({ ...formData, schoolName: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="teacher_name">Nome do(a) Professor(a)</Label>
                <Input
                  id="teacher_name"
                  placeholder="Ex: Maria Silva"
                  value={formData.teacherName}
                  onChange={(e) => setFormData({ ...formData, teacherName: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="class_name">Turma</Label>
                <Input
                  id="class_name"
                  placeholder="Ex: 3º A"
                  value={formData.className}
                  onChange={(e) => setFormData({ ...formData, className: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="instructions">Instruções para o Aluno</Label>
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

        {/* Selected Questions */}
        <Card>
          <CardHeader>
            <CardTitle>Questões Selecionadas ({selectedQuestions.length})</CardTitle>
            <CardDescription>
              Arraste para reordenar ou clique no X para remover
            </CardDescription>
          </CardHeader>
          <CardContent>
            {selectedQuestions.length > 0 ? (
              <DndContext 
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext 
                  items={selectedQuestions}
                  strategy={verticalListSortingStrategy}
                >
                  <div className="space-y-2">
                    {getSelectedQuestionObjects().map((question, index) => (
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
            ) : (
              <p className="text-center text-muted-foreground py-4">
                Nenhuma questão selecionada. Selecione questões abaixo.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Question Bank */}
        <Card>
          <CardHeader>
            <CardTitle>Banco de Questões</CardTitle>
            <CardDescription>
              Selecione as questões para adicionar à prova
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Filters */}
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
                <SelectTrigger className="w-full sm:w-40">
                  <SelectValue placeholder="Disciplina" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas</SelectItem>
                  {displaySubjects.map((subject) => (
                    <SelectItem key={subject} value={subject}>
                      {subject}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              </div>
              
              <div className="space-y-1 w-full sm:w-32 shrink-0">
                <Label>Série</Label>
                <Select value={filterGrade} onValueChange={setFilterGrade}>
                  <SelectTrigger>
                    <SelectValue placeholder="Série" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todas</SelectItem>
                    {displayGrades.map((grade) => (
                      <SelectItem key={grade} value={grade}>
                        {grade}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-1 w-full sm:w-40 shrink-0">
                <Label>Tipo de Questão</Label>
                <Select value={filterType} onValueChange={setFilterType}>
                  <SelectTrigger>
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

            {/* Questions List */}
            {filteredQuestions.length > 0 ? (
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {filteredQuestions.map((question) => (
                  <div
                    key={question.id}
                    className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${selectedQuestions.includes(question.id)
                      ? 'bg-primary/10 border-primary'
                      : 'hover:bg-muted'
                      }`}
                    onClick={() => toggleQuestion(question.id)}
                  >
                    <div className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${selectedQuestions.includes(question.id)
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-muted-foreground/30'
                      }`}>
                      {selectedQuestions.includes(question.id) && (
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="h-3 w-3"
                        >
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium">{question.title}</p>
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {question.content}
                      </p>
                      <div className="flex flex-wrap gap-2 mt-2">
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
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-8">
                {questions.length === 0
                  ? 'Nenhuma questão cadastrada. Crie questões primeiro.'
                  : 'Nenhuma questão encontrada com os filtros aplicados.'}
              </p>
            )}
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex gap-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
          >
            Cancelar
          </Button>
          <Button type="submit" disabled={isPending || selectedQuestions.length === 0}>
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Criar Prova
          </Button>
        </div>
      </form>
    </div>
  )
}
