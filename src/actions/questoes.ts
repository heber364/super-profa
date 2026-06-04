'use server'

import { auth } from '@/auth'
import prisma from '@/lib/prisma'
import { revalidatePath } from 'next/cache'

export async function getQuestionsAction() {
  const session = await auth()
  if (!session?.user) return { error: 'Usuário não autenticado' }

  try {
    const questions = await prisma.question.findMany({
      where: { user_id: session.user.id },
      orderBy: { created_at: 'desc' }
    })
    return { data: questions }
  } catch (error: any) {
    return { error: 'Erro ao buscar questões' }
  }
}

export async function getQuestionAction(id: string) {
  const session = await auth()
  if (!session?.user) return { error: 'Usuário não autenticado' }

  try {
    const question = await prisma.question.findUnique({
      where: { id, user_id: session.user.id }
    })
    if (!question) return { error: 'Questão não encontrada' }
    return { data: question }
  } catch (error: any) {
    return { error: 'Erro ao buscar questão' }
  }
}

export async function createQuestionAction(formData: any) {
  const session = await auth()
  if (!session?.user) return { error: 'Usuário não autenticado' }

  try {
    const question = await prisma.question.create({
      data: {
        user_id: session.user.id,
        ...formData
      }
    })
    revalidatePath('/dashboard/questoes')
    return { success: true, question }
  } catch (error: any) {
    return { error: 'Erro ao salvar questão: ' + error.message }
  }
}

export async function updateQuestionAction(id: string, formData: any) {
  const session = await auth()
  if (!session?.user) return { error: 'Usuário não autenticado' }

  try {
    await prisma.question.update({
      where: { id },
      data: formData
    })
    revalidatePath(`/dashboard/questoes/${id}`)
    revalidatePath('/dashboard/questoes')
    return { success: true }
  } catch (error: any) {
    return { error: 'Erro ao atualizar questão: ' + error.message }
  }
}

export async function deleteQuestionAction(id: string) {
  const session = await auth()
  if (!session?.user) return { error: 'Usuário não autenticado' }

  try {
    await prisma.question.delete({
      where: { id }
    })
    revalidatePath('/dashboard/questoes')
    return { success: true }
  } catch (error: any) {
    return { error: 'Erro ao excluir questão: ' + error.message }
  }
}
