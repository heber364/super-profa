'use client'

import { useState, useEffect, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { createExamAction } from '@/actions/provas'
import { getProfileAction } from '@/actions/profile'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { SUBJECTS, GRADES, QUESTION_TYPES } from '@/lib/types'
import type { Question } from '@/lib/types'
import { Loader2, Search, GripVertical, X, Plus } from 'lucide-react'
import { CreateQuestionModal } from '@/components/dashboard/create-question-modal'

export default function NewExamPage() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [questions, setQuestions] = useState<Question[]>([])
  const [selectedQuestions, setSelectedQuestions] = useState<string[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [filterSubject, setFilterSubject] = useState('all')
  const [filterGrade, setFilterGrade] = useState('all')
  const router = useRouter()
  const supabase = createClient()
  const [isPending, startTransition] = useTransition()
  const [profileClasses, setProfileClasses] = useState<string[]>([])
  const [profileSubjects, setProfileSubjects] = useState<string[]>([])

  const [formData, setFormData] = useState({
    title: '',
    subject: '',
    grade: '',
    description: '',
    instructions: '',
    school_name: '',
    teacher_name: '',
    class_name: '',
    exam_date: '',
  })

  useEffect(() => {
    loadQuestions()
    getProfileAction().then(({ data }) => {
      if (data) {
        setProfileClasses(data.classes || [])
        setProfileSubjects(data.favorite_subjects || [])
        setFormData(prev => ({
          ...prev,
          school_name: prev.school_name || data.school_name || '',
          subject: prev.subject || (data.favorite_subjects?.length === 1 ? data.favorite_subjects[0] : ''),
          grade: prev.grade || (data.classes?.length === 1 ? data.classes[0] : '')
        }))
      }
    })
  }, [])

  const displaySubjects = profileSubjects.length > 0 ? profileSubjects : SUBJECTS
  const displayGrades = profileClasses.length > 0 ? profileClasses : GRADES

  const loadQuestions = async () => {
    const { data } = await supabase
      .from('questions')
      .select('*')
      .order('created_at', { ascending: false })

    if (data) {
      setQuestions(data)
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
    return matchesSearch && matchesSubject && matchesGrade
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
      school_name: formData.school_name || null,
      teacher_name: formData.teacher_name || null,
      class_name: formData.class_name || null,
      exam_date: formData.exam_date || null,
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
                <Input
                  id="exam_date"
                  type="date"
                  value={formData.exam_date}
                  onChange={(e) => setFormData({ ...formData, exam_date: e.target.value })}
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="subject">Disciplina *</Label>
                <Select
                  value={formData.subject || undefined}
                  onValueChange={(value) => setFormData((prev) => ({ ...prev, subject: value }))}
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
                  onValueChange={(value) => setFormData((prev) => ({ ...prev, grade: value }))}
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
                  value={formData.school_name}
                  onChange={(e) => setFormData({ ...formData, school_name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="teacher_name">Nome do(a) Professor(a)</Label>
                <Input
                  id="teacher_name"
                  placeholder="Ex: Maria Silva"
                  value={formData.teacher_name}
                  onChange={(e) => setFormData({ ...formData, teacher_name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="class_name">Turma</Label>
                <Input
                  id="class_name"
                  placeholder="Ex: 3º A"
                  value={formData.class_name}
                  onChange={(e) => setFormData({ ...formData, class_name: e.target.value })}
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
              <div className="space-y-2">
                {getSelectedQuestionObjects().map((question, index) => (
                  <div
                    key={question.id}
                    className="flex items-center gap-3 p-3 bg-muted rounded-lg"
                  >
                    <GripVertical className="h-4 w-4 text-muted-foreground cursor-grab" />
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
                      onClick={() => removeQuestion(question.id)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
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
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar questões..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>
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
              <Select value={filterGrade} onValueChange={setFilterGrade}>
                <SelectTrigger className="w-full sm:w-32">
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
              <CreateQuestionModal onSuccess={handleNewQuestionCreated}>
                <Button type="button" variant="default" className="w-full sm:w-auto shrink-0">
                  <Plus className="mr-2 h-4 w-4" />
                  Nova Questão
                </Button>
              </CreateQuestionModal>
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
                    <div className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                      selectedQuestions.includes(question.id)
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
