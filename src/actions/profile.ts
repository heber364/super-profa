
'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function getProfileAction() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Usuário não autenticado' }
  }

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('user_id', user.id)
    .single()

  if (error && error.code !== 'PGRST116') { // PGRST116: no rows returned
    return { error: 'Erro ao buscar perfil' }
  }

  return { data }
}

export async function updateProfileAction(profileData: any) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()


  if (!user) {
    return { error: 'Usuário não autenticado' }
  }

  const { data: existingProfile } = await supabase
    .from('profiles')
    .select('id')
    .eq('user_id', user.id)
    .single()

  let error;
  if (existingProfile) {
    const { error: updateError } = await supabase
      .from('profiles')
      .update({
        ...profileData,
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', user.id)
    error = updateError
  } else {
    const { error: insertError } = await supabase
      .from('profiles')
      .insert({
        user_id: user.id,
        ...profileData,
      })
    error = insertError
  }

  if (error) {
    return { error: 'Erro ao salvar perfil: ' + error.message }
  }

  revalidatePath('/dashboard/perfil')
  revalidatePath('/dashboard/provas/nova')
  return { success: true }
}
