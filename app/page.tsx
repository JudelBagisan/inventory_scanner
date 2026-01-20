'use client'

import { useState } from 'react'
import { processDocument } from './actions'

type Status = 'idle' | 'uploading' | 'extracting' | 'generating' | 'done' | 'error'

export default function Home() {
  const [status, setStatus] = useState<Status>('idle')
  const [file, setFile] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null)
  const [extractedData, setExtractedData] = useState<any>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0])
      setError(null)
      setStatus('idle')
      setDownloadUrl(null)
      setExtractedData(null)
    }
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0])
      setError(null)
      setStatus('idle')
      setDownloadUrl(null)
      setExtractedData(null)
    }
  }

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
  }

  const handleSubmit = async () => {
    if (!file) {
      setError('Please select a file first')
      return
    }

    try {
      setStatus('uploading')
      setError(null)
      
      const formData = new FormData()
      formData.append('file', file)

      setStatus('extracting')
      
      const result = await processDocument(formData)

      if (!result.success) {
        throw new Error(result.error || 'Failed to process document')
      }

      setExtractedData(result.data)
      setStatus('generating')

      // Simulate a brief delay for generating Excel
      await new Promise(resolve => setTimeout(resolve, 500))

      // Create download URL from base64
      const blob = base64ToBlob(result.excelBase64!, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
      const url = URL.createObjectURL(blob)
      setDownloadUrl(url)
      setStatus('done')

    } catch (err: any) {
      setError(err.message || 'An error occurred')
      setStatus('error')
    }
  }

  const base64ToBlob = (base64: string, type: string) => {
    const binary = atob(base64)
    const array = []
    for (let i = 0; i < binary.length; i++) {
      array.push(binary.charCodeAt(i))
    }
    return new Blob([new Uint8Array(array)], { type })
  }

  const getStatusMessage = () => {
    switch (status) {
      case 'uploading':
        return 'Uploading file...'
      case 'extracting':
        return 'Extracting data with AI...'
      case 'generating':
        return 'Generating Excel file...'
      case 'done':
        return 'Processing complete!'
      case 'error':
        return 'Error occurred'
      default:
        return 'Ready to process'
    }
  }

  const getStatusColor = () => {
    switch (status) {
      case 'uploading':
      case 'extracting':
      case 'generating':
        return 'text-blue-600'
      case 'done':
        return 'text-green-600'
      case 'error':
        return 'text-red-600'
      default:
        return 'text-gray-600'
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            PDS Automator
          </h1>
          <p className="text-lg text-gray-600">
            Upload your Philippine Personal Data Sheet (CS Form 212) and get an auto-filled Excel file
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-xl p-8">
          {/* File Upload Area */}
          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            className={`border-2 border-dashed rounded-lg p-12 text-center transition-colors ${
              file
                ? 'border-green-400 bg-green-50'
                : 'border-gray-300 hover:border-blue-400 bg-gray-50'
            }`}
          >
            <input
              type="file"
              id="file-upload"
              accept="image/*,.pdf"
              onChange={handleFileChange}
              className="hidden"
            />
            
            <label
              htmlFor="file-upload"
              className="cursor-pointer"
            >
              <div className="flex flex-col items-center">
                <svg
                  className="w-16 h-16 text-gray-400 mb-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                  />
                </svg>
                {file ? (
                  <div className="text-sm">
                    <p className="text-green-600 font-semibold mb-1">File selected:</p>
                    <p className="text-gray-700">{file.name}</p>
                    <p className="text-gray-500 text-xs mt-1">
                      ({(file.size / 1024 / 1024).toFixed(2)} MB)
                    </p>
                  </div>
                ) : (
                  <div className="text-sm">
                    <p className="text-gray-700 font-semibold mb-1">
                      Drop your PDS form here or click to browse
                    </p>
                    <p className="text-gray-500">
                      Supports JPG, PNG, PDF (max 10MB)
                    </p>
                  </div>
                )}
              </div>
            </label>
          </div>

          {/* Status Indicator */}
          <div className="mt-6 mb-6">
            <div className="flex items-center justify-center space-x-2">
              {status !== 'idle' && status !== 'error' && (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
              )}
              <p className={`text-sm font-medium ${getStatusColor()}`}>
                {getStatusMessage()}
              </p>
            </div>

            {/* Progress Steps */}
            <div className="mt-4 flex justify-center items-center space-x-2">
              <div className={`h-2 w-2 rounded-full ${status === 'uploading' || status === 'extracting' || status === 'generating' || status === 'done' ? 'bg-blue-600' : 'bg-gray-300'}`}></div>
              <div className={`h-1 w-12 ${status === 'extracting' || status === 'generating' || status === 'done' ? 'bg-blue-600' : 'bg-gray-300'}`}></div>
              <div className={`h-2 w-2 rounded-full ${status === 'extracting' || status === 'generating' || status === 'done' ? 'bg-blue-600' : 'bg-gray-300'}`}></div>
              <div className={`h-1 w-12 ${status === 'generating' || status === 'done' ? 'bg-blue-600' : 'bg-gray-300'}`}></div>
              <div className={`h-2 w-2 rounded-full ${status === 'generating' || status === 'done' ? 'bg-blue-600' : 'bg-gray-300'}`}></div>
              <div className={`h-1 w-12 ${status === 'done' ? 'bg-green-600' : 'bg-gray-300'}`}></div>
              <div className={`h-2 w-2 rounded-full ${status === 'done' ? 'bg-green-600' : 'bg-gray-300'}`}></div>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-800 text-sm">{error}</p>
            </div>
          )}

          {/* Extracted Data Preview */}
          {extractedData && (
            <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h3 className="text-sm font-semibold text-blue-900 mb-2">Extracted Data:</h3>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <span className="text-gray-600">Surname:</span>{' '}
                  <span className="text-gray-900 font-medium">{extractedData.surname || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-gray-600">First Name:</span>{' '}
                  <span className="text-gray-900 font-medium">{extractedData.firstName || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-gray-600">Middle Name:</span>{' '}
                  <span className="text-gray-900 font-medium">{extractedData.middleName || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-gray-600">Date of Birth:</span>{' '}
                  <span className="text-gray-900 font-medium">{extractedData.dob || 'N/A'}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-gray-600">Address:</span>{' '}
                  <span className="text-gray-900 font-medium">{extractedData.address || 'N/A'}</span>
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-4">
            <button
              onClick={handleSubmit}
              disabled={!file || (status !== 'idle' && status !== 'error' && status !== 'done')}
              className={`flex-1 py-3 px-6 rounded-lg font-semibold text-white transition-colors ${
                !file || (status !== 'idle' && status !== 'error' && status !== 'done')
                  ? 'bg-gray-300 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              {status === 'done' ? 'Process Again' : 'Process Document'}
            </button>

            {status === 'done' && downloadUrl && (
              <a
                href={downloadUrl}
                download={`PDS_${file?.name.split('.')[0]}_${new Date().toISOString().split('T')[0]}.xlsx`}
                className="flex-1 py-3 px-6 rounded-lg font-semibold text-white bg-green-600 hover:bg-green-700 transition-colors text-center"
              >
                Download Excel
              </a>
            )}
          </div>
        </div>

        {/* Information Section */}
        <div className="mt-8 bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">How it works:</h2>
          <ol className="list-decimal list-inside space-y-2 text-gray-700 text-sm">
            <li>Upload a scanned image or PDF of your PDS form (CS Form 212)</li>
            <li>Our AI-powered system extracts the key information using Google Gemini</li>
            <li>The data is automatically mapped to the correct cells in the Excel template</li>
            <li>Download your pre-filled Excel file and review/edit as needed</li>
          </ol>
        </div>
      </div>
    </main>
  )
}