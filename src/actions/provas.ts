'use server'

import { auth } from '@/auth'
import prisma from '@/lib/prisma'
import { revalidatePath } from 'next/cache'

export async function getExamAction(id: string) {
  const session = await auth()
  if (!session?.user) return { error: 'Usuário não autenticado' }

  try {
    const exam = await prisma.exam.findUnique({
      where: { id, userId: session.user.id },
      include: {
        examQuestions: {
          include: {
            question: true
          }
        }
      }
    })
    if (!exam) return { error: 'Prova não encontrada' }
    
    const serializedExam = {
      ...exam,
      examQuestions: exam.examQuestions.map(eq => ({
        ...eq,
        points: Number(eq.points)
      }))
    }
    
    return { data: serializedExam }
  } catch (error: any) {
    return { error: 'Erro ao buscar prova' }
  }
}

export async function createExamAction(examData: any, selectedQuestions: string[]) {
  const session = await auth()
  if (!session?.user) return { error: 'Usuário não autenticado' }

  if (examData.examDate === "") examData.examDate = null
  if (examData.examDate) examData.examDate = new Date(examData.examDate)

  try {
    const exam = await prisma.exam.create({
      data: {
        userId: session.user.id,
        ...examData,
        examQuestions: {
          create: selectedQuestions.map((questionId, index) => ({
            questionId: questionId,
            orderIndex: index + 1,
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

  if (examData.examDate === "") examData.examDate = null
  if (examData.examDate) examData.examDate = new Date(examData.examDate)

  try {
    await prisma.examQuestion.deleteMany({
      where: { examId: examId }
    })

    await prisma.exam.update({
      where: { id: examId },
      data: {
        ...examData,
        examQuestions: {
          create: selectedQuestions.map((questionId, index) => ({
            questionId: questionId,
            orderIndex: index + 1,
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
      where: { examId: examId }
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
