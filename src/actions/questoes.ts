'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function createQuestionAction(formData: any) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  
  if (!user) {
    return { error: 'Usuário não autenticado' }
  }

  const questionData = {
    user_id: user.id,
    ...formData
  }

  const { data, error } = await supabase
    .from('questions')
    .insert(questionData)
    .select()
    .single()

  if (error) {
    return { error: 'Erro ao salvar questão: ' + error.message }
  }

  revalidatePath('/dashboard/questoes')
  return { success: true, question: data }
}

export async function updateQuestionAction(id: string, formData: any) {
  const supabase = await createClient()
  
  const questionData = {
    ...formData,
    updated_at: new Date().toISOString(),
  }

  const { error } = await supabase
    .from('questions')
    .update(questionData)
    .eq('id', id)

  if (error) {
    return { error: 'Erro ao atualizar questão: ' + error.message }
  }

  revalidatePath(`/dashboard/questoes/${id}`)
  revalidatePath('/dashboard/questoes')
  return { success: true }
}

export async function deleteQuestionAction(id: string) {
  const supabase = await createClient()
  
  const { error } = await supabase
    .from('questions')
    .delete()
    .eq('id', id)

  if (error) {
    return { error: 'Erro ao excluir questão: ' + error.message }
  }

  revalidatePath('/dashboard/questoes')
  return { success: true }
}
