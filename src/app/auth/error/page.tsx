import Link from 'next/link'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { AlertCircle } from 'lucide-react'

export default function AuthErrorPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md text-center">
        <CardHeader>
          <div className="flex justify-center mb-4">
            <div className="p-3 bg-destructive/10 rounded-full">
              <AlertCircle className="h-8 w-8 text-destructive" />
            </div>
          </div>
          <CardTitle className="text-2xl">Erro na autenticação</CardTitle>
          <CardDescription>
            Ocorreu um erro durante o processo de autenticação. 
            Por favor, tente novamente.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Se o problema persistir, tente criar uma nova conta ou entre em contato com o suporte.
          </p>
        </CardContent>
        <CardFooter className="justify-center gap-4">
          <Button variant="outline" asChild>
            <Link href="/auth/login">Fazer login</Link>
          </Button>
          <Button asChild>
            <Link href="/auth/sign-up">Criar conta</Link>
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
