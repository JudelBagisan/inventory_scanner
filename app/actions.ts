'use server'

import { GoogleGenerativeAI } from '@google/generative-ai'
import ExcelJS from 'exceljs'
import path from 'path'
import fs from 'fs/promises'

interface ExtractedData {
  surname: string
  firstName: string
  middleName: string
  dob: string
  address: string
}

interface ProcessResult {
  success: boolean
  data?: ExtractedData
  excelBase64?: string
  error?: string
}

export async function processDocument(formData: FormData): Promise<ProcessResult> {
  try {
    const file = formData.get('file') as File
    if (!file) {
      return { success: false, error: 'No file provided' }
    }

    // Convert file to base64
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    const base64 = buffer.toString('base64')

    // Determine MIME type
    let mimeType = file.type
    if (!mimeType || mimeType === 'application/octet-stream') {
      const extension = file.name.split('.').pop()?.toLowerCase()
      switch (extension) {
        case 'jpg':
        case 'jpeg':
          mimeType = 'image/jpeg'
          break
        case 'png':
          mimeType = 'image/png'
          break
        case 'pdf':
          mimeType = 'application/pdf'
          break
        default:
          mimeType = 'image/jpeg'
      }
    }

    // Extract data using Gemini AI
    const extractedData = await extractDataWithGemini(base64, mimeType)

    // Generate Excel file
    const excelBase64 = await generateExcelFile(extractedData)

    return {
      success: true,
      data: extractedData,
      excelBase64,
    }
  } catch (error: any) {
    console.error('Error processing document:', error)
    return {
      success: false,
      error: error.message || 'Failed to process document',
    }
  }
}

async function extractDataWithGemini(
  base64Image: string,
  mimeType: string
): Promise<ExtractedData> {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured')
  }

  const genAI = new GoogleGenerativeAI(apiKey)
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })

  // The crucial prompt for extracting PDS data
  const prompt = `Analyze this image of a Civil Service Form 212 (Personal Data Sheet). Identify the following fields regardless of handwriting or layout: Surname, First Name, Middle Name, Date of Birth, and Residential Address. Return **only** a valid JSON string with keys: "surname", "firstName", "middleName", "dob", "address". Do not use markdown formatting. If a field is not clearly visible or readable, use an empty string for that field.`

  try {
    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          data: base64Image,
          mimeType: mimeType,
        },
      },
    ])

    const response = await result.response
    const text = response.text()

    // Clean the response (remove markdown code blocks if present)
    let cleanedText = text.trim()
    if (cleanedText.startsWith('```json')) {
      cleanedText = cleanedText.replace(/```json\n?/g, '').replace(/```\n?/g, '')
    } else if (cleanedText.startsWith('```')) {
      cleanedText = cleanedText.replace(/```\n?/g, '')
    }

    // Parse JSON response
    const data = JSON.parse(cleanedText) as ExtractedData

    return {
      surname: data.surname || '',
      firstName: data.firstName || '',
      middleName: data.middleName || '',
      dob: data.dob || '',
      address: data.address || '',
    }
  } catch (error: any) {
    console.error('Gemini API error:', error)
    throw new Error(`Failed to extract data: ${error.message}`)
  }
}

async function generateExcelFile(data: ExtractedData): Promise<string> {
  const workbook = new ExcelJS.Workbook()

  // Path to template file
  const templatePath = path.join(process.cwd(), 'PDS_Template.xlsx')

  try {
    // Try to load existing template
    try {
      await workbook.xlsx.readFile(templatePath)
    } catch (error) {
      // If template doesn't exist, create a new workbook with a basic structure
      const worksheet = workbook.addWorksheet('Personal Data Sheet')
      
      // Create basic PDS structure
      worksheet.mergeCells('A1:F1')
      worksheet.getCell('A1').value = 'CS FORM 212 (Revised 2017)'
      worksheet.getCell('A1').font = { bold: true, size: 14 }
      worksheet.getCell('A1').alignment = { horizontal: 'center', vertical: 'middle' }
      
      worksheet.mergeCells('A2:F2')
      worksheet.getCell('A2').value = 'PERSONAL DATA SHEET'
      worksheet.getCell('A2').font = { bold: true, size: 16 }
      worksheet.getCell('A2').alignment = { horizontal: 'center', vertical: 'middle' }
      
      // Section headers
      worksheet.getCell('A5').value = 'I. PERSONAL INFORMATION'
      worksheet.getCell('A5').font = { bold: true, size: 12 }
      
      // Field labels
      worksheet.getCell('A7').value = '2. SURNAME'
      worksheet.getCell('A8').value = '    FIRST NAME'
      worksheet.getCell('A9').value = '    MIDDLE NAME'
      worksheet.getCell('A11').value = '3. DATE OF BIRTH'
      worksheet.getCell('A13').value = '4. PLACE OF BIRTH'
      worksheet.getCell('A15').value = '5. RESIDENTIAL ADDRESS'
      
      // Set column widths
      worksheet.getColumn('A').width = 20
      worksheet.getColumn('B').width = 15
      worksheet.getColumn('C').width = 15
      worksheet.getColumn('D').width = 15
      worksheet.getColumn('E').width = 15
      worksheet.getColumn('F').width = 15
    }

    // Get the first worksheet
    const worksheet = workbook.worksheets[0]

    // Map data to specific cells (adjust based on your actual template structure)
    // These are example cell mappings - modify according to your actual PDS_Template.xlsx
    
    // Try to find cells by searching for labels, or use default positions
    const surnameCell = findCellByLabel(worksheet, 'SURNAME') || 'C7'
    const firstNameCell = findCellByLabel(worksheet, 'FIRST NAME') || 'C8'
    const middleNameCell = findCellByLabel(worksheet, 'MIDDLE NAME') || 'C9'
    const dobCell = findCellByLabel(worksheet, 'DATE OF BIRTH') || 'C11'
    const addressCell = findCellByLabel(worksheet, 'RESIDENTIAL ADDRESS') || 'C15'

    // Set the values
    worksheet.getCell(surnameCell).value = data.surname
    worksheet.getCell(firstNameCell).value = data.firstName
    worksheet.getCell(middleNameCell).value = data.middleName
    worksheet.getCell(dobCell).value = data.dob
    worksheet.getCell(addressCell).value = data.address

    // Style the filled cells
    const filledCells = [surnameCell, firstNameCell, middleNameCell, dobCell, addressCell]
    filledCells.forEach(cellAddress => {
      const cell = worksheet.getCell(cellAddress)
      cell.font = { size: 11 }
      cell.alignment = { vertical: 'middle', wrapText: true }
    })

    // Convert workbook to base64
    const buffer = await workbook.xlsx.writeBuffer()
    return Buffer.from(buffer).toString('base64')
  } catch (error: any) {
    console.error('Excel generation error:', error)
    throw new Error(`Failed to generate Excel file: ${error.message}`)
  }
}

function findCellByLabel(worksheet: ExcelJS.Worksheet, label: string): string | null {
  let foundCell: string | null = null
  
  worksheet.eachRow((row, rowNumber) => {
    row.eachCell((cell, colNumber) => {
      const cellValue = cell.value?.toString().toUpperCase() || ''
      if (cellValue.includes(label.toUpperCase())) {
        // Return the cell to the right of the label
        const nextCol = String.fromCharCode(65 + colNumber) // Convert to column letter
        foundCell = `${nextCol}${rowNumber}`
      }
    })
  })
  
  return foundCell
}