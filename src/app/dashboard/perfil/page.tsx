'use client'

import { useState, useEffect } from 'react'
import { getProfileAction, updateProfileAction, uploadLogoAction } from '@/actions/profile'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Loader2, Upload, X } from 'lucide-react'
import { SUBJECTS, GRADES } from '@/lib/types'
import { toast } from 'sonner'

export default function ProfilePage() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploadingLogo, setUploadingLogo] = useState(false)
  const [error, setError] = useState('')
  const [logoFile, setLogoFile] = useState<File | null>(null)

  const [formData, setFormData] = useState({
    schoolName: '',
    schoolLogoUrl: '',
    classes: [] as string[],
    favoriteSubjects: [] as string[],
  })

  useEffect(() => {
    loadProfile()
  }, [])

  const loadProfile = async () => {
    try {
      const { data, error } = await getProfileAction()
      if (error) {
        if (error !== 'Erro ao buscar perfil') {
          setError(error)
        }
      } else if (data) {
        setFormData({
          schoolName: data.schoolName || '',
          schoolLogoUrl: data.schoolLogoUrl || '',
          classes: data.classes || [],
          favoriteSubjects: data.favoriteSubjects || [],
        })
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const toggleClass = (grade: string) => {
    setFormData(prev => ({
      ...prev,
      classes: prev.classes.includes(grade)
        ? prev.classes.filter(c => c !== grade)
        : [...prev.classes, grade]
    }))
  }

  const toggleSubject = (subject: string) => {
    setFormData(prev => ({
      ...prev,
      favoriteSubjects: prev.favoriteSubjects.includes(subject)
        ? prev.favoriteSubjects.filter(s => s !== subject)
        : [...prev.favoriteSubjects, subject]
    }))
  }

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setLogoFile(file)
    const objectUrl = URL.createObjectURL(file)
    setFormData(prev => ({ ...prev, schoolLogoUrl: objectUrl }))
  }

  const removeLogo = () => {
    setLogoFile(null)
    setFormData(prev => ({ ...prev, schoolLogoUrl: '' }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')

    let finalLogoUrl = formData.schoolLogoUrl

    if (logoFile) {
      try {
        setUploadingLogo(true)
        const formDataFile = new FormData()
        formDataFile.append('file', logoFile)
        
        const result = await uploadLogoAction(formDataFile)
        if (result.error) throw new Error(result.error)
        
        finalLogoUrl = result.url || ''
      } catch (error: any) {
        toast.error('Erro ao fazer upload da logo: ' + error.message)
        setSaving(false)
        setUploadingLogo(false)
        return
      }
    }

    const result = await updateProfileAction({
      ...formData,
      schoolLogoUrl: finalLogoUrl
    })

    if (result?.error) {
      setError(result.error)
      toast.error('Erro ao salvar perfil')
    } else {
      toast.success('Perfil salvo com sucesso!')
      setLogoFile(null) // reseta o arquivo após salvar
      setFormData(prev => ({ ...prev, schoolLogoUrl: finalLogoUrl }))
    }

    setSaving(false)
    setUploadingLogo(false)
  }

  if (loading) {
    return <div className="flex h-[200px] items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Perfil do Professor</h1>
        <p className="text-muted-foreground mt-1">
          Configure suas preferências para agilizar a criação de provas e questões.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl">
        {error && (
          <div className="p-3 text-sm text-destructive bg-destructive/10 rounded-md">
            {error}
          </div>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Informações da Escola</CardTitle>
            <CardDescription>
              Esses dados serão usados no cabeçalho das suas provas geradas.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="school_name">Nome da Escola</Label>
              <Input
                id="school_name"
                placeholder="Ex: Escola Municipal..."
                value={formData.schoolName}
                onChange={(e) => setFormData({ ...formData, schoolName: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label>Logo da Escola</Label>
              <div className="flex items-center gap-4">
                {formData.schoolLogoUrl ? (
                  <div className="relative h-24 w-24 rounded-md border bg-muted flex items-center justify-center p-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={formData.schoolLogoUrl}
                      alt="Logo da escola"
                      className="max-h-full max-w-full object-contain"
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      className="absolute -top-2 -right-2 h-6 w-6 rounded-full"
                      onClick={removeLogo}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                ) : (
                  <div className="h-24 w-24 rounded-md border border-dashed flex flex-col items-center justify-center text-muted-foreground bg-muted/50">
                    {uploadingLogo ? (
                      <Loader2 className="h-6 w-6 animate-spin" />
                    ) : (
                      <Upload className="h-6 w-6 mb-1" />
                    )}
                  </div>
                )}

                <div className="flex-1">
                  <Input
                    id="logo-upload"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleLogoUpload}
                    disabled={uploadingLogo}
                  />
                  <Label
                    htmlFor="logo-upload"
                    className="cursor-pointer inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground h-9 px-4 py-2"
                  >
                    {uploadingLogo ? 'Enviando...' : formData.schoolLogoUrl ? 'Trocar Logo' : 'Enviar Logo'}
                  </Label>
                  <p className="text-xs text-muted-foreground mt-2">
                    Formatos suportados: PNG, JPG. Essa imagem será adicionada ao gerar a prova em PDF.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Preferências</CardTitle>
            <CardDescription>
              Selecione as turmas e disciplinas que você mais utiliza.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <Label>Turmas que Leciona</Label>
              <div className="flex flex-wrap gap-2">
                {GRADES.map((grade) => {
                  const isSelected = formData.classes.includes(grade)
                  return (
                    <Badge
                      key={grade}
                      variant={isSelected ? 'default' : 'outline'}
                      className="cursor-pointer text-sm py-1 px-3"
                      onClick={() => toggleClass(grade)}
                    >
                      {grade}
                    </Badge>
                  )
                })}
              </div>
            </div>

            <div className="space-y-3">
              <Label>Disciplinas Favoritas</Label>
              <div className="flex flex-wrap gap-2">
                {SUBJECTS.map((subject) => {
                  const isSelected = formData.favoriteSubjects.includes(subject)
                  return (
                    <Badge
                      key={subject}
                      variant={isSelected ? 'default' : 'outline'}
                      className="cursor-pointer text-sm py-1 px-3"
                      onClick={() => toggleSubject(subject)}
                    >
                      {subject}
                    </Badge>
                  )
                })}
              </div>
            </div>
          </CardContent>
        </Card>

        <Button type="submit" disabled={saving}>
          {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Salvar Alterações
        </Button>
      </form>
    </div>
  )
}
