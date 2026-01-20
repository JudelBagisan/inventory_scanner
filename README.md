# PDS Automator

A Next.js application that automatically extracts data from Philippine Personal Data Sheet (CS Form 212) images/PDFs and generates pre-filled Excel files.

## Features

- 🤖 AI-powered OCR using Google Gemini API
- 📄 Supports image uploads (JPG, PNG) and PDFs
- 📊 Automatic Excel file generation with extracted data
- 🎨 Modern, responsive UI with Tailwind CSS
- ⚡ Built with Next.js 14 App Router and TypeScript

## Prerequisites

- Node.js 18+ installed
- A Google Gemini API key (get one at [Google AI Studio](https://makersuite.google.com/app/apikey))

## Installation

1. Install dependencies:

```bash
npm install
```

2. Create a `.env.local` file in the root directory:

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

3. **(Optional)** Create your custom Excel template:
   - Place a file named `PDS_Template.xlsx` in the project root
   - The system will automatically use it if available
   - If no template exists, a basic PDS structure will be generated

## Running the Application

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

1. Upload a scanned image or PDF of a PDS form (CS Form 212)
2. Click "Process Document"
3. Wait for AI extraction and Excel generation
4. Download the pre-filled Excel file

## Excel Template Cell Mappings

If you create a custom `PDS_Template.xlsx`, the following data fields are mapped:

- **Surname** → Cell C7 (or next to "SURNAME" label)
- **First Name** → Cell C8 (or next to "FIRST NAME" label)
- **Middle Name** → Cell C9 (or next to "MIDDLE NAME" label)
- **Date of Birth** → Cell C11 (or next to "DATE OF BIRTH" label)
- **Residential Address** → Cell C15 (or next to "RESIDENTIAL ADDRESS" label)

The system automatically searches for these labels in your template and fills the adjacent cells.

## Gemini AI Prompt

The application uses this specific prompt to extract data:

> "Analyze this image of a Civil Service Form 212 (Personal Data Sheet). Identify the following fields regardless of handwriting or layout: Surname, First Name, Middle Name, Date of Birth, and Residential Address. Return **only** a valid JSON string with keys: "surname", "firstName", "middleName", "dob", "address". Do not use markdown formatting."

## Project Structure

```
scanner/
├── app/
│   ├── actions.ts          # Server actions (Gemini API + Excel processing)
│   ├── page.tsx            # Main UI component
│   ├── layout.tsx          # Root layout
│   └── globals.css         # Global styles
├── PDS_Template.xlsx       # Excel template (optional)
├── .env.local              # Environment variables (create this)
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── next.config.js
```

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **AI/OCR:** Google Gemini API (`@google/generative-ai`)
- **Excel Processing:** ExcelJS

## Building for Production

```bash
npm run build
npm start
```

## Troubleshooting

### "GEMINI_API_KEY is not configured" error
- Make sure you've created `.env.local` with your Gemini API key
- Restart the development server after adding environment variables

### Excel template not found
- The system will generate a basic template automatically
- To use a custom template, place `PDS_Template.xlsx` in the project root

### Upload fails
- Ensure file size is under 10MB
- Check that the file is a valid image or PDF

## License

MIT
