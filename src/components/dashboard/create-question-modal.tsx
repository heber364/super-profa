'use client'

import { useState, useTransition, useEffect } from 'react'
import { createQuestionAction } from '@/actions/questoes'
import { getProfileAction } from '@/actions/profile'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { ScrollArea } from '@/components/ui/scroll-area'
import { SUBJECTS, GRADES, QUESTION_TYPES, DIFFICULTIES, type QuestionType, type Question } from '@/lib/types'
import { Loader2, Plus, Trash2 } from 'lucide-react'

interface CreateQuestionModalProps {
  onSuccess: (question: Question) => void
  children: React.ReactNode // Usually the trigger button
}

export function CreateQuestionModal({ onSuccess, children }: CreateQuestionModalProps) {
  const [open, setOpen] = useState(false)
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()
  const [profileClasses, setProfileClasses] = useState<string[]>([])
  const [profileSubjects, setProfileSubjects] = useState<string[]>([])

  useEffect(() => {
    if (open) {
      getProfileAction().then(({ data }) => {
        if (data) {
          setProfileClasses(data.classes || [])
          setProfileSubjects(data.favoriteSubjects || [])
          
          // Pre-selecionar se houver apenas uma opção
          setFormData(prev => ({
            ...prev,
            subject: prev.subject || (data.favoriteSubjects?.length === 1 ? data.favoriteSubjects[0] : ''),
            grade: prev.grade || (data.classes?.length === 1 ? data.classes[0] : '')
          }))
        }
      })
    }
  }, [open])

  const displaySubjects = profileSubjects.length > 0 ? profileSubjects : SUBJECTS
  const displayGrades = profileClasses.length > 0 ? profileClasses : GRADES

  const [formData, setFormData] = useState({
    title: '',
    content: '',
    type: 'multiple_choice' as QuestionType,
    subject: '',
    grade: '',
    topic: '',
    difficulty: 'medium',
    options: ['', '', '', ''],
    correctAnswer: '',
  })

  const resetForm = () => {
    setFormData({
      title: '',
      content: '',
      type: 'multiple_choice',
      subject: '',
      grade: '',
      topic: '',
      difficulty: 'medium',
      options: ['', '', '', ''],
      correctAnswer: '',
    })
    setError('')
  }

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
      correctAnswer: formData.correctAnswer || null,
    }

    startTransition(async () => {
      const result = await createQuestionAction(questionData)
      if (result?.error) {
        setError(result.error)
      } else if (result?.question) {
        onSuccess(result.question as unknown as Question)
        setOpen(false)
        resetForm()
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

  return (
    <Dialog open={open} onOpenChange={(val) => {
      if (!val) resetForm()
      setOpen(val)
    }}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="max-w-5xl  flex flex-col max-h-[90vh] p-0 overflow-hidden">
        <DialogHeader className="p-6 pb-2 shrink-0">
          <DialogTitle>Nova Questão Rápida</DialogTitle>
          <DialogDescription>
            Crie uma nova questão que será adicionada diretamente à sua prova.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto px-6 pb-2">
          <form onSubmit={handleSubmit} className="space-y-6 pr-4">
            {error && (
              <div className="p-3 text-sm text-destructive bg-destructive/10 rounded-md">
                {error}
              </div>
            )}

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="subject">Disciplina *</Label>
                <Select
                  value={formData.subject || undefined}
                  onValueChange={(value) => setFormData({ ...formData, subject: value })}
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
                  onValueChange={(value) => setFormData({ ...formData, grade: value })}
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

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="type">Tipo de Questão *</Label>
                <Select
                  value={formData.type || undefined}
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
                  value={formData.difficulty || undefined}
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
                rows={4}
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
                  value={formData.correctAnswer || undefined}
                  onValueChange={(value) => setFormData({ ...formData, correctAnswer: value })}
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
                  value={formData.correctAnswer}
                  onChange={(e) => setFormData({ ...formData, correctAnswer: e.target.value })}
                />
              </div>
            )}
          </form>
        </div>

        <div className="p-6 pt-4 border-t bg-background shrink-0">
          <div className="flex justify-end">
            <Button onClick={handleSubmit} disabled={isPending} className="w-full sm:w-auto">
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Salvar Questão
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
