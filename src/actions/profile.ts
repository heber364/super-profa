'use server'

import { auth } from '@/auth'
import prisma from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { writeFile, mkdir } from 'fs/promises'
import path from 'path'

export async function getProfileAction() {
  const session = await auth()
  const user = session?.user

  if (!user?.id) {
    return { error: 'Usuário não autenticado' }
  }

  try {
    const profile = await prisma.profile.findUnique({
      where: { userId: user.id }
    })

    return { data: profile }
  } catch (error) {
    return { error: 'Erro ao buscar perfil' }
  }
}

export async function updateProfileAction(profileData: any) {
  const session = await auth()
  const user = session?.user

  if (!user?.id) {
    return { error: 'Usuário não autenticado' }
  }

  try {
    const existingProfile = await prisma.profile.findUnique({
      where: { userId: user.id },
      select: { id: true }
    })

    if (existingProfile) {
      await prisma.profile.update({
        where: { userId: user.id },
        data: {
          ...profileData,
          updatedAt: new Date()
        }
      })
    } else {
      await prisma.profile.create({
        data: {
          userId: user.id,
          ...profileData
        }
      })
    }

    if (profileData.schoolLogoUrl !== undefined) {
      await prisma.user.update({
        where: { id: user.id },
        data: { image: profileData.schoolLogoUrl || null }
      })
    }

    revalidatePath('/dashboard/perfil')
    revalidatePath('/dashboard/provas/nova')
    return { success: true }
  } catch (error: any) {
    return { error: 'Erro ao salvar perfil: ' + error.message }
  }
}

export async function uploadLogoAction(formData: FormData) {
  const session = await auth()
  const user = session?.user

  if (!user?.id) {
    return { error: 'Usuário não autenticado' }
  }

  const file = formData.get('file') as File
  if (!file) {
    return { error: 'Nenhum arquivo enviado' }
  }

  try {
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    const fileExt = file.name.split('.').pop()
    const fileName = `${Date.now()}-${Math.round(Math.random() * 1000)}.${fileExt}`
    const uploadDir = path.join(process.cwd(), 'public', 'logos')
    await mkdir(uploadDir, { recursive: true })
    const filePath = path.join(uploadDir, fileName)

    await writeFile(filePath, buffer)
    
    return { url: `/logos/${fileName}` }
  } catch (error: any) {
    return { error: 'Erro ao fazer upload da logo: ' + error.message }
  }
}
