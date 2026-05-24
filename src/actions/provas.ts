'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function createExamAction(examData: any, selectedQuestions: string[]) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    return { error: 'Usuário não autenticado' }
  }

  const { data: exam, error: examError } = await supabase
    .from('exams')
    .insert({
      user_id: user.id,
      ...examData
    })
    .select()
    .single()

  if (examError) {
    return { error: 'Erro ao criar prova: ' + examError.message }
  }

  const examQuestions = selectedQuestions.map((questionId, index) => ({
    exam_id: exam.id,
    question_id: questionId,
    order_index: index + 1,
    points: 1.0,
  }))

  const { error: questionsError } = await supabase
    .from('exam_questions')
    .insert(examQuestions)

  if (questionsError) {
    return { error: 'Erro ao adicionar questões: ' + questionsError.message }
  }

  revalidatePath('/dashboard/provas')
  return { success: true, examId: exam.id }
}

export async function updateExamAction(examId: string, examData: any, selectedQuestions: string[]) {
  const supabase = await createClient()

  const { error: examError } = await supabase
    .from('exams')
    .update({
      ...examData,
      updated_at: new Date().toISOString(),
    })
    .eq('id', examId)

  if (examError) {
    return { error: 'Erro ao atualizar prova: ' + examError.message }
  }

  await supabase
    .from('exam_questions')
    .delete()
    .eq('exam_id', examId)

  const examQuestions = selectedQuestions.map((questionId, index) => ({
    exam_id: examId,
    question_id: questionId,
    order_index: index,
    points: 1.0,
  }))

  const { error: questionsError } = await supabase
    .from('exam_questions')
    .insert(examQuestions)

  if (questionsError) {
    return { error: 'Erro ao atualizar questões: ' + questionsError.message }
  }

  revalidatePath(`/dashboard/provas/${examId}`)
  revalidatePath('/dashboard/provas')
  return { success: true }
}

export async function deleteExamAction(examId: string) {
  const supabase = await createClient()

  await supabase
    .from('exam_questions')
    .delete()
    .eq('exam_id', examId)

  const { error } = await supabase
    .from('exams')
    .delete()
    .eq('id', examId)

  if (error) {
    return { error: 'Erro ao excluir prova: ' + error.message }
  }

  revalidatePath('/dashboard/provas')
  return { success: true }
}
