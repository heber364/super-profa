'use server'

import { signIn, signOut } from '@/auth'
import { AuthError } from 'next-auth'
import prisma from '@/lib/prisma'
import argon2 from 'argon2'
import { redirect } from 'next/navigation'

export async function loginAction(formData: FormData) {
  try {
    await signIn('credentials', {
      email: formData.get('email'),
      password: formData.get('password'),
      redirectTo: '/dashboard',
    })
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case 'CredentialsSignin':
          return { error: 'Email ou senha incorretos' }
        default:
          return { error: 'Ocorreu um erro ao fazer login' }
      }
    }
    throw error // Re-throw para o Next.js gerenciar o redirect corretamente
  }
}

export async function signUpAction(formData: FormData, origin: string) {
  const email = formData.get('email') as string
  const password = formData.get('password') as string
  const name = formData.get('name') as string

  try {
    const existingUser = await prisma.user.findUnique({ where: { email } })
    if (existingUser) {
      return { error: 'Este email já está em uso' }
    }

    const passwordHash = await argon2.hash(password)

    await prisma.user.create({
      data: {
        email,
        name,
        passwordHash,
      },
    })
  } catch (error) {
    return { error: 'Ocorreu um erro ao criar a conta' }
  }

  // Depois de criar a conta, redirecionamos para o login
  redirect('/auth/login')
}

export async function logOutAction() {
  await signOut({ redirectTo: '/auth/login' })
}
