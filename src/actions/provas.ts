'use server'

import { auth } from '@/auth'
import prisma from '@/lib/prisma'
import { revalidatePath } from 'next/cache'

export async function getExamAction(id: string) {
  const session = await auth()
  if (!session?.user) return { error: 'Usuário não autenticado' }

  try {
    const exam = await prisma.exam.findUnique({
      where: { id, user_id: session.user.id },
      include: {
        examQuestions: {
          include: {
            question: true
          }
        }
      }
    })
    if (!exam) return { error: 'Prova não encontrada' }
    return { data: exam }
  } catch (error: any) {
    return { error: 'Erro ao buscar prova' }
  }
}

export async function createExamAction(examData: any, selectedQuestions: string[]) {
  const session = await auth()
  if (!session?.user) return { error: 'Usuário não autenticado' }

  if (examData.exam_date === "") examData.exam_date = null
  if (examData.exam_date) examData.exam_date = new Date(examData.exam_date)

  try {
    const exam = await prisma.exam.create({
      data: {
        user_id: session.user.id,
        ...examData,
        examQuestions: {
          create: selectedQuestions.map((questionId, index) => ({
            question_id: questionId,
            order_index: index + 1,
            points: 1.0
          }))
        }
      }
    })
    revalidatePath('/dashboard/provas')
    return { success: true, examId: exam.id }
  } catch (error: any) {
    return { error: 'Erro ao criar prova: ' + error.message }
  }
}

export async function updateExamAction(examId: string, examData: any, selectedQuestions: string[]) {
  const session = await auth()
  if (!session?.user) return { error: 'Usuário não autenticado' }

  if (examData.exam_date === "") examData.exam_date = null
  if (examData.exam_date) examData.exam_date = new Date(examData.exam_date)

  try {
    await prisma.examQuestion.deleteMany({
      where: { exam_id: examId }
    })

    await prisma.exam.update({
      where: { id: examId },
      data: {
        ...examData,
        examQuestions: {
          create: selectedQuestions.map((questionId, index) => ({
            question_id: questionId,
            order_index: index + 1,
            points: 1.0
          }))
        }
      }
    })

    revalidatePath(`/dashboard/provas/${examId}`)
    revalidatePath('/dashboard/provas')
    return { success: true }
  } catch (error: any) {
    return { error: 'Erro ao atualizar prova: ' + error.message }
  }
}

export async function deleteExamAction(examId: string) {
  const session = await auth()
  if (!session?.user) return { error: 'Usuário não autenticado' }

  try {
    await prisma.examQuestion.deleteMany({
      where: { exam_id: examId }
    })
    
    await prisma.exam.delete({
      where: { id: examId }
    })

    revalidatePath('/dashboard/provas')
    return { success: true }
  } catch (error: any) {
    return { error: 'Erro ao excluir prova: ' + error.message }
  }
}
