'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { FileText, FileDown, Loader2 } from 'lucide-react'
import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, BorderStyle } from 'docx'
import { saveAs } from 'file-saver'
import jsPDF from 'jspdf'
import { getProfileAction } from '@/actions/profile'
import { toast } from 'sonner'
import type { Exam, Question } from '@/lib/types'

interface ExamQuestion {
  id: string
  question: Question
  orderIndex: number
  points: number
}

interface ExportButtonsProps {
  exam: Exam
  questions: ExamQuestion[]
}

const QUESTION_TYPE_LABELS: Record<string, string> = {
  multiple_choice: 'Múltipla Escolha',
  true_false: 'Verdadeiro ou Falso',
  essay: 'Dissertativa',
  fill_blank: 'Complete a Lacuna',
}

export function ExportButtons({ exam, questions }: ExportButtonsProps) {
  const [loadingWord, setLoadingWord] = useState(false)
  const [loadingPdf, setLoadingPdf] = useState(false)

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return ''
    return new Date(dateStr).toLocaleDateString('pt-BR')
  }

  const exportToWord = async () => {
    setLoadingWord(true)

    try {
      const children: any[] = []

      // Header - School name
      if (exam.schoolName) {
        children.push(
          new Paragraph({
            children: [new TextRun({ text: exam.schoolName, bold: true, size: 28 })],
            alignment: AlignmentType.CENTER,
            spacing: { after: 100 },
          })
        )
      }

      // Title
      children.push(
        new Paragraph({
          children: [new TextRun({ text: exam.title, bold: true, size: 32 })],
          alignment: AlignmentType.CENTER,
          spacing: { after: 200 },
        })
      )

      // Exam info line
      const infoLine = [
        exam.subject,
        exam.grade,
        exam.className,
        exam.examDate ? `Data: ${formatDate(exam.examDate as unknown as string)}` : '',
      ].filter(Boolean).join(' | ')

      children.push(
        new Paragraph({
          children: [new TextRun({ text: infoLine, size: 22 })],
          alignment: AlignmentType.CENTER,
          spacing: { after: 200 },
        })
      )

      // Teacher name
      if (exam.teacherName) {
        children.push(
          new Paragraph({
            children: [new TextRun({ text: `Professor(a): ${exam.teacherName}`, size: 22 })],
            alignment: AlignmentType.CENTER,
            spacing: { after: 300 },
          })
        )
      }

      // Student info fields
      children.push(
        new Paragraph({
          children: [new TextRun({ text: 'Nome: _______________________________________________   Data: ____/____/____', size: 22 })],
          spacing: { after: 200 },
        })
      )

      // Instructions
      if (exam.instructions) {
        children.push(
          new Paragraph({
            children: [new TextRun({ text: 'Instruções:', bold: true, size: 22 })],
            spacing: { before: 200 },
          })
        )
        children.push(
          new Paragraph({
            children: [new TextRun({ text: exam.instructions, size: 22, italics: true })],
            spacing: { after: 300 },
          })
        )
      }

      // Separator line
      children.push(
        new Paragraph({
          children: [new TextRun({ text: '─'.repeat(80), size: 22 })],
          spacing: { before: 200, after: 300 },
        })
      )

      // Questions
      questions.forEach((eq, index) => {
        const q = eq.question

        // Question number and content
        children.push(
          new Paragraph({
            children: [
              new TextRun({ text: `${index + 1}) `, bold: true, size: 24 }),
              new TextRun({ text: q.content, size: 24 }),
            ],
            spacing: { before: 300, after: 150 },
          })
        )

        // Options for multiple choice
        if (q.type === 'multiple_choice' && q.options) {
          ; (q.options as string[]).forEach((option, optIndex) => {
            children.push(
              new Paragraph({
                children: [
                  new TextRun({ text: `    ${String.fromCharCode(65 + optIndex)}) `, size: 22 }),
                  new TextRun({ text: option, size: 22 }),
                ],
                spacing: { after: 80 },
              })
            )
          })
        }

        // True/False options
        if (q.type === 'true_false') {
          children.push(
            new Paragraph({
              children: [new TextRun({ text: '    (   ) Verdadeiro     (   ) Falso', size: 22 })],
              spacing: { after: 100 },
            })
          )
        }

        // Fill blank - answer line
        if (q.type === 'fill_blank') {
          children.push(
            new Paragraph({
              children: [new TextRun({ text: '    R: _____________________________________________', size: 22 })],
              spacing: { after: 100 },
            })
          )
        }

        // Essay - answer lines
        if (q.type === 'essay') {
          for (let i = 0; i < 5; i++) {
            children.push(
              new Paragraph({
                children: [new TextRun({ text: '    _______________________________________________', size: 22 })],
                spacing: { after: 50 },
              })
            )
          }
        }
      })

      const doc = new Document({
        sections: [{
          properties: {
            page: {
              margin: {
                top: 720,
                right: 720,
                bottom: 720,
                left: 720,
              },
            },
          },
          children,
        }],
      })

      const blob = await Packer.toBlob(doc)
      saveAs(blob, `${exam.title.replace(/[^a-zA-Z0-9]/g, '_')}.docx`)
    } catch (error) {
      console.error('Erro ao exportar para Word:', error)
    }

    setLoadingWord(false)
  }

  const exportToPdf = async () => {
    setLoadingPdf(true)

    try {
      // Buscar perfil para pegar a logo
      const { data: profile } = await getProfileAction()
      let logoBase64: string | null = null
      let logoWidth = 25
      let logoHeight = 25

      console.log(profile)
      if (profile?.schoolLogoUrl) {
        try {
          const res = await fetch(profile.schoolLogoUrl)
          if (!res.ok) throw new Error(`Falha ao baixar imagem: ${res.status} ${res.statusText}`)

          const blob = await res.blob()
          if (!blob.type.startsWith('image/')) {
            throw new Error(`URL não retornou uma imagem válida. Tipo: ${blob.type}`)
          }

          logoBase64 = await new Promise<string>((resolve) => {
            const reader = new FileReader()
            reader.onloadend = () => resolve(reader.result as string)
            reader.readAsDataURL(blob)
          })
        } catch (e: any) {
          console.error("Failed to load logo for PDF", e)
          toast.error("Aviso: A logo não pôde ser carregada. Detalhe: " + (e.message || 'Desconhecido'))
        }
      }

      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      })

      const pageWidth = pdf.internal.pageSize.getWidth()
      const pageHeight = pdf.internal.pageSize.getHeight()
      const margin = 15
      const contentWidth = pageWidth - margin * 2
      let y = margin

      const addNewPageIfNeeded = (neededSpace: number) => {
        if (y + neededSpace > pageHeight - margin) {
          pdf.addPage()
          y = margin
          return true
        }
        return false
      }

      // Helper to wrap text
      const addWrappedText = (text: string, x: number, maxWidth: number, fontSize: number, isBold = false) => {
        pdf.setFontSize(fontSize)
        pdf.setFont('helvetica', isBold ? 'bold' : 'normal')
        const lines = pdf.splitTextToSize(text, maxWidth)
        lines.forEach((line: string) => {
          addNewPageIfNeeded(fontSize / 2 + 2)
          pdf.text(line, x, y)
          y += fontSize / 2 + 2
        })
      }

      // Logo
      if (logoBase64) {
        try {
          // Tentar extrair o tipo da imagem (jpeg, png, etc) a partir do base64
          const mimeType = logoBase64.match(/data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+).*,.*/)?.[1] || 'image/png'
          const imageFormat = mimeType.split('/')[1].toUpperCase() === 'JPEG' ? 'JPEG' : 'PNG'

          pdf.addImage(logoBase64, imageFormat, pageWidth / 2 - (logoWidth / 2), y, logoWidth, logoHeight)
          y += logoHeight + 5
        } catch (imgError) {
          console.error("Erro ao adicionar logo no PDF:", imgError)
          // Continua gerando o PDF mesmo se a logo falhar
        }
      }

      // Header
      if (exam.schoolName) {
        pdf.setFontSize(14)
        pdf.setFont('helvetica', 'bold')
        pdf.text(exam.schoolName, pageWidth / 2, y, { align: 'center' })
        y += 8
      }

      // Title
      pdf.setFontSize(16)
      pdf.setFont('helvetica', 'bold')
      pdf.text(exam.title, pageWidth / 2, y, { align: 'center' })
      y += 8

      // Info line
      const infoLine = [
        exam.subject,
        exam.grade,
        exam.className,
        exam.examDate ? `Data: ${formatDate(exam.examDate as unknown as string)}` : '',
      ].filter(Boolean).join(' | ')

      pdf.setFontSize(11)
      pdf.setFont('helvetica', 'normal')
      pdf.text(infoLine, pageWidth / 2, y, { align: 'center' })
      y += 6

      // Teacher
      if (exam.teacherName) {
        pdf.text(`Professor(a): ${exam.teacherName}`, pageWidth / 2, y, { align: 'center' })
        y += 8
      }

      // Student fields
      y += 4
      pdf.setFontSize(11)
      pdf.text('Nome: _________________________________________   Data: ___/___/___', margin, y)
      y += 10

      // Instructions
      if (exam.instructions) {
        pdf.setFont('helvetica', 'bold')
        pdf.text('Instruções:', margin, y)
        y += 5
        pdf.setFont('helvetica', 'italic')
        const instrLines = pdf.splitTextToSize(exam.instructions, contentWidth)
        instrLines.forEach((line: string) => {
          pdf.text(line, margin, y)
          y += 5
        })
        y += 5
      }

      // Separator
      pdf.setDrawColor(0)
      pdf.line(margin, y, pageWidth - margin, y)
      y += 10

      // Questions
      questions.forEach((eq, index) => {
        const q = eq.question

        addNewPageIfNeeded(30)

        // Question number and content
        pdf.setFontSize(11)
        pdf.setFont('helvetica', 'bold')
        const questionPrefix = `${index + 1}) `
        pdf.text(questionPrefix, margin, y)

        const prefixWidth = pdf.getTextWidth(questionPrefix)
        pdf.setFont('helvetica', 'normal')
        const questionLines = pdf.splitTextToSize(q.content, contentWidth - prefixWidth - 5)

        questionLines.forEach((line: string, lineIndex: number) => {
          if (lineIndex === 0) {
            pdf.text(line, margin + prefixWidth, y)
          } else {
            addNewPageIfNeeded(6)
            pdf.text(line, margin + prefixWidth, y)
          }
          y += 6
        })

        y += 2

        // Options for multiple choice
        if (q.type === 'multiple_choice' && q.options) {
          (q.options as string[]).forEach((option, optIndex) => {
            addNewPageIfNeeded(6)
            pdf.text(`     ${String.fromCharCode(65 + optIndex)}) ${option}`, margin, y)
            y += 6
          })
        }

        // True/False
        if (q.type === 'true_false') {
          addNewPageIfNeeded(6)
          pdf.text('     (   ) Verdadeiro     (   ) Falso', margin, y)
          y += 6
        }

        // Fill blank
        if (q.type === 'fill_blank') {
          addNewPageIfNeeded(8)
          pdf.text('     R: _________________________________________', margin, y)
          y += 8
        }

        // Essay
        if (q.type === 'essay') {
          for (let i = 0; i < 4; i++) {
            addNewPageIfNeeded(8)
            pdf.line(margin + 5, y, pageWidth - margin, y)
            y += 8
          }
        }

        y += 6
      })

      pdf.save(`${exam.title.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`)
      toast.success('PDF exportado com sucesso!')
    } catch (error: any) {
      console.error('Erro ao exportar para PDF:', error)
      toast.error('Erro ao exportar PDF: ' + (error.message || 'Erro desconhecido'))
    }

    setLoadingPdf(false)
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button onClick={exportToWord} disabled={loadingWord || questions.length === 0} variant="outline">
        {loadingWord ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <FileText className="mr-2 h-4 w-4" />
        )}
        Exportar Word
      </Button>
      <Button onClick={exportToPdf} disabled={loadingPdf || questions.length === 0} variant="outline">
        {loadingPdf ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <FileDown className="mr-2 h-4 w-4" />
        )}
        Exportar PDF
      </Button>
    </div>
  )
}
