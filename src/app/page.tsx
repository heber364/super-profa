import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { BookOpen, FileText, Download, FolderOpen, Shield, Clock } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="h-6 w-6 text-primary" />
            <span className="font-semibold text-lg">ProvaFácil</span>
          </div>
          <div className="flex gap-2">
            <Button asChild variant="ghost">
              <Link href="/auth/login">Entrar</Link>
            </Button>
            <Button asChild>
              <Link href="/auth/sign-up">Criar Conta</Link>
            </Button>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="py-20 px-4">
          <div className="container mx-auto text-center max-w-3xl">
            <h1 className="text-4xl md:text-5xl font-bold text-balance mb-6">
              Organize suas questões e provas de forma simples
            </h1>
            <p className="text-xl text-muted-foreground mb-8 text-pretty">
              Chega de ficar formatando documentos no Word! Crie, organize e reutilize suas questões facilmente. Exporte provas prontas para Word ou PDF.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg">
                <Link href="/auth/sign-up">
                  Começar Gratuitamente
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/auth/login">
                  Já tenho conta
                </Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="py-20 px-4 bg-muted/50">
          <div className="container mx-auto">
            <h2 className="text-3xl font-bold text-center mb-12">
              Tudo que você precisa para organizar suas provas
            </h2>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              <Card>
                <CardHeader>
                  <FolderOpen className="h-10 w-10 text-primary mb-2" />
                  <CardTitle>Banco de Questões</CardTitle>
                  <CardDescription>
                    Salve suas questões organizadas por disciplina, série e tipo. Nunca mais perca uma questão boa que você criou!
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card>
                <CardHeader>
                  <FileText className="h-10 w-10 text-primary mb-2" />
                  <CardTitle>Monte Provas Facilmente</CardTitle>
                  <CardDescription>
                    Selecione questões do seu banco e monte provas em minutos. Reordene as questões com arrastar e soltar.
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card>
                <CardHeader>
                  <Download className="h-10 w-10 text-primary mb-2" />
                  <CardTitle>Exporte para Word e PDF</CardTitle>
                  <CardDescription>
                    Exporte suas provas prontas para imprimir ou editar. Formatação profissional automática.
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card>
                <CardHeader>
                  <Clock className="h-10 w-10 text-primary mb-2" />
                  <CardTitle>Economize Tempo</CardTitle>
                  <CardDescription>
                    Sem perder tempo com formatação. Foque no conteúdo das questões, o sistema cuida do resto.
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card>
                <CardHeader>
                  <BookOpen className="h-10 w-10 text-primary mb-2" />
                  <CardTitle>Reutilize Questões</CardTitle>
                  <CardDescription>
                    Use as mesmas questões em diferentes provas ao longo dos anos. Seu acervo só cresce!
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card>
                <CardHeader>
                  <Shield className="h-10 w-10 text-primary mb-2" />
                  <CardTitle>Seguro na Nuvem</CardTitle>
                  <CardDescription>
                    Suas questões ficam salvas na nuvem. Acesse de qualquer computador, tablet ou celular.
                  </CardDescription>
                </CardHeader>
              </Card>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20 px-4">
          <div className="container mx-auto text-center max-w-2xl">
            <h2 className="text-3xl font-bold mb-4">
              Pronto para organizar suas provas?
            </h2>
            <p className="text-lg text-muted-foreground mb-8">
              Crie sua conta gratuita e comece a usar agora mesmo.
            </p>
            <Button asChild size="lg">
              <Link href="/auth/sign-up">
                Criar Conta Grátis
              </Link>
            </Button>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t py-8 px-4">
        <div className="container mx-auto text-center text-sm text-muted-foreground">
          <p>ProvaFácil - Feito com carinho para professores</p>
        </div>
      </footer>
    </div>
  )
}
