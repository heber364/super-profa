export type QuestionType = 'multiple_choice' | 'true_false' | 'essay' | 'fill_blank'
export type Difficulty = 'easy' | 'medium' | 'hard'
export type Grade = '1º ano' | '2º ano' | '3º ano' | '4º ano' | '5º ano'

export interface Question {
  id: string
  user_id: string
  title: string
  content: string
  type: QuestionType
  subject: string
  grade: string
  topic?: string
  difficulty?: Difficulty
  options?: string[]
  correct_answer?: string
  created_at: Date | string
  updated_at: Date | string
}

export interface Exam {
  id: string
  user_id: string
  title: string
  subject: string
  grade: string
  description?: string
  instructions?: string
  school_name?: string
  teacher_name?: string
  class_name?: string
  exam_date?: Date | string | null
  created_at: Date | string
  updated_at: Date | string
}

export interface ExamQuestion {
  id: string
  exam_id: string
  question_id: string
  order_index: number
  points: number
  question?: Question
}

export interface ExamWithQuestions extends Exam {
  exam_questions: ExamQuestion[]
}

export const SUBJECTS = [
  'Português',
  'Matemática',
  'Ciências',
  'História',
  'Geografia',
  'Artes',
  'Educação Física',
  'Inglês',
  'Ensino Religioso',
] as const

export const GRADES: Grade[] = ['1º ano', '2º ano', '3º ano', '4º ano', '5º ano']

export const QUESTION_TYPES: { value: QuestionType; label: string }[] = [
  { value: 'multiple_choice', label: 'Múltipla Escolha' },
  { value: 'true_false', label: 'Verdadeiro ou Falso' },
  { value: 'essay', label: 'Dissertativa' },
  { value: 'fill_blank', label: 'Complete a Lacuna' },
]

export const DIFFICULTIES: { value: Difficulty; label: string }[] = [
  { value: 'easy', label: 'Fácil' },
  { value: 'medium', label: 'Médio' },
  { value: 'hard', label: 'Difícil' },
]
