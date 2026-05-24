'use client'

import { useState, useEffect, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { updateQuestionAction } from '@/actions/questoes'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { SUBJECTS, GRADES, QUESTION_TYPES, DIFFICULTIES, type QuestionType, type Question } from '@/lib/types'
import { Loader2, Plus, Trash2, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

export default function EditQuestionPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [error, setError] = useState('')
  const [questionId, setQuestionId] = useState('')
  const router = useRouter()
  const supabase = createClient()
  const [isPending, startTransition] = useTransition()

  const [formData, setFormData] = useState({
    title: '',
    content: '',
    type: 'multiple_choice' as QuestionType,
    subject: '',
    grade: '',
    topic: '',
    difficulty: 'medium',
    options: ['', '', '', ''],
    correct_answer: '',
  })

  useEffect(() => {
    const fetchQuestion = async () => {
      params.then(({ id }) => {
        setQuestionId(id)

        supabase
          .from('questions')
          .select('*')
          .eq('id', id)
          .single()
          .then(({ data: question, error }) => {
            if (error || !question) {
              router.push('/dashboard/questoes')
              return
            }

            setFormData({
              title: question.title,
              content: question.content,
              type: question.type as QuestionType,
              subject: question.subject,
              grade: question.grade,
              topic: question.topic || '',
              difficulty: question.difficulty || 'medium',
              options: question.options || ['', '', '', ''],
              correct_answer: question.correct_answer || '',
            })
            setFetching(false)
          })
      })
    }

    fetchQuestion()
  }, [params, router, supabase])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    const questionData = {
      title: formData.title,
      content: formData.content,
      type: formData.type,
      subject: formData.subject,
      grade: formData.grade,
      topic: formData.topic || null,
      difficulty: formData.difficulty,
      options: formData.type === 'multiple_choice' ? formData.options.filter(o => o.trim()) : null,
      correct_answer: formData.correct_answer || null,
    }

    startTransition(async () => {
      const result = await updateQuestionAction(questionId, questionData)
      if (result?.error) {
        setError(result.error)
      } else {
        router.push(`/dashboard/questoes/${questionId}`)
      }
    })
  }

  const updateOption = (index: number, value: string) => {
    const newOptions = [...formData.options]
    newOptions[index] = value
    setFormData({ ...formData, options: newOptions })
  }

  const addOption = () => {
    setFormData({ ...formData, options: [...formData.options, ''] })
  }

  const removeOption = (index: number) => {
    const newOptions = formData.options.filter((_, i) => i !== index)
    setFormData({ ...formData, options: newOptions })
  }

  if (fetching) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Button asChild variant="ghost">
        <Link href={`/dashboard/questoes/${questionId}`}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar
        </Link>
      </Button>

      <div>
        <h1 className="text-3xl font-bold">Editar Questão</h1>
        <p className="text-muted-foreground mt-1">
          Atualize os dados da questão
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>Informações da Questão</CardTitle>
            <CardDescription>
              Edite os detalhes da questão
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {error && (
              <div className="p-3 text-sm text-destructive bg-destructive/10 rounded-md">
                {error}
              </div>
            )}

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="subject">Disciplina *</Label>
                <Select
                  value={formData.subject}
                  onValueChange={(value) => setFormData({ ...formData, subject: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione a disciplina" />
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
                <Label htmlFor="grade">Série *</Label>
                <Select
                  value={formData.grade}
                  onValueChange={(value) => setFormData({ ...formData, grade: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione a série" />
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

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="type">Tipo de Questão *</Label>
                <Select
                  value={formData.type}
                  onValueChange={(value) => setFormData({ ...formData, type: value as QuestionType })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    {QUESTION_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="difficulty">Dificuldade</Label>
                <Select
                  value={formData.difficulty}
                  onValueChange={(value) => setFormData({ ...formData, difficulty: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione a dificuldade" />
                  </SelectTrigger>
                  <SelectContent>
                    {DIFFICULTIES.map((diff) => (
                      <SelectItem key={diff.value} value={diff.value}>
                        {diff.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="title">Título/Resumo da Questão *</Label>
              <Input
                id="title"
                placeholder="Ex: Interpretação de texto - Fábula"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="topic">Assunto/Tema</Label>
              <Input
                id="topic"
                placeholder="Ex: Fábulas, Interpretação de texto"
                value={formData.topic}
                onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="content">Enunciado da Questão *</Label>
              <Textarea
                id="content"
                placeholder="Digite o enunciado completo da questão..."
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                rows={5}
                required
              />
            </div>

            {formData.type === 'multiple_choice' && (
              <div className="space-y-4">
                <Label>Alternativas</Label>
                {formData.options.map((option, index) => (
                  <div key={index} className="flex gap-2 items-center">
                    <span className="text-sm font-medium w-6">
                      {String.fromCharCode(65 + index)})
                    </span>
                    <Input
                      placeholder={`Alternativa ${String.fromCharCode(65 + index)}`}
                      value={option}
                      onChange={(e) => updateOption(index, e.target.value)}
                    />
                    {formData.options.length > 2 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeOption(index)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ))}
                {formData.options.length < 6 && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addOption}
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Adicionar Alternativa
                  </Button>
                )}
              </div>
            )}

            {formData.type === 'true_false' && (
              <div className="space-y-2">
                <Label>Resposta Correta</Label>
                <Select
                  value={formData.correct_answer}
                  onValueChange={(value) => setFormData({ ...formData, correct_answer: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione a resposta" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Verdadeiro">Verdadeiro</SelectItem>
                    <SelectItem value="Falso">Falso</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            {(formData.type === 'multiple_choice' || formData.type === 'fill_blank') && (
              <div className="space-y-2">
                <Label htmlFor="correct_answer">
                  {formData.type === 'multiple_choice' ? 'Resposta Correta (letra)' : 'Resposta Esperada'}
                </Label>
                <Input
                  id="correct_answer"
                  placeholder={formData.type === 'multiple_choice' ? 'Ex: A' : 'Ex: resposta esperada'}
                  value={formData.correct_answer}
                  onChange={(e) => setFormData({ ...formData, correct_answer: e.target.value })}
                />
              </div>
            )}

            <div className="flex gap-4 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Salvar Alterações
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </div>
  )
}
