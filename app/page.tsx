'use client'

import { useState } from 'react'
import axios from 'axios'

export default function Home() {
  const [accessToken, setAccessToken] = useState('')
  const [pageId, setPageId] = useState('')
  const [videoFile, setVideoFile] = useState<File | null>(null)
  const [videoTitle, setVideoTitle] = useState('')
  const [videoDescription, setVideoDescription] = useState('')
  const [uploading, setUploading] = useState(false)
  const [uploadStatus, setUploadStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null)

  const handleVideoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setVideoFile(e.target.files[0])
    }
  }

  const handleUpload = async () => {
    if (!accessToken || !pageId || !videoFile) {
      setUploadStatus({
        type: 'error',
        message: 'Please fill in all required fields and select a video'
      })
      return
    }

    setUploading(true)
    setUploadStatus(null)

    try {
      const formData = new FormData()
      formData.append('video', videoFile)
      formData.append('accessToken', accessToken)
      formData.append('pageId', pageId)
      formData.append('title', videoTitle)
      formData.append('description', videoDescription)

      const response = await axios.post('/api/upload-video', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })

      setUploadStatus({
        type: 'success',
        message: `Video uploaded successfully! Video ID: ${response.data.id}`
      })

      // Reset form
      setVideoFile(null)
      setVideoTitle('')
      setVideoDescription('')
      const fileInput = document.getElementById('video-input') as HTMLInputElement
      if (fileInput) fileInput.value = ''
    } catch (error: any) {
      setUploadStatus({
        type: 'error',
        message: error.response?.data?.error || 'Failed to upload video. Please check your credentials and try again.'
      })
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-lg shadow-xl p-8">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              Facebook Video Uploader
            </h1>
            <p className="text-gray-600">
              Automatically upload videos to your Facebook page
            </p>
          </div>

          <div className="space-y-6">
            {/* Access Token */}
            <div>
              <label htmlFor="access-token" className="block text-sm font-medium text-gray-700 mb-2">
                Facebook Access Token *
              </label>
              <input
                id="access-token"
                type="password"
                value={accessToken}
                onChange={(e) => setAccessToken(e.target.value)}
                placeholder="Enter your Facebook Page Access Token"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <p className="mt-1 text-xs text-gray-500">
                Get your access token from the{' '}
                <a
                  href="https://developers.facebook.com/tools/explorer/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  Facebook Graph API Explorer
                </a>
              </p>
            </div>

            {/* Page ID */}
            <div>
              <label htmlFor="page-id" className="block text-sm font-medium text-gray-700 mb-2">
                Facebook Page ID *
              </label>
              <input
                id="page-id"
                type="text"
                value={pageId}
                onChange={(e) => setPageId(e.target.value)}
                placeholder="Enter your Facebook Page ID"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Video File */}
            <div>
              <label htmlFor="video-input" className="block text-sm font-medium text-gray-700 mb-2">
                Video File *
              </label>
              <input
                id="video-input"
                type="file"
                accept="video/*"
                onChange={handleVideoSelect}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              />
              {videoFile && (
                <p className="mt-2 text-sm text-gray-600">
                  Selected: {videoFile.name} ({(videoFile.size / 1024 / 1024).toFixed(2)} MB)
                </p>
              )}
            </div>

            {/* Video Title */}
            <div>
              <label htmlFor="video-title" className="block text-sm font-medium text-gray-700 mb-2">
                Video Title (Optional)
              </label>
              <input
                id="video-title"
                type="text"
                value={videoTitle}
                onChange={(e) => setVideoTitle(e.target.value)}
                placeholder="Enter video title"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Video Description */}
            <div>
              <label htmlFor="video-description" className="block text-sm font-medium text-gray-700 mb-2">
                Video Description (Optional)
              </label>
              <textarea
                id="video-description"
                value={videoDescription}
                onChange={(e) => setVideoDescription(e.target.value)}
                placeholder="Enter video description"
                rows={4}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Upload Button */}
            <button
              onClick={handleUpload}
              disabled={uploading}
              className={`w-full py-3 px-6 rounded-lg text-white font-semibold ${
                uploading
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 active:bg-blue-800'
              } transition-colors duration-200`}
            >
              {uploading ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Uploading...
                </span>
              ) : (
                'Upload to Facebook'
              )}
            </button>

            {/* Status Message */}
            {uploadStatus && (
              <div
                className={`p-4 rounded-lg ${
                  uploadStatus.type === 'success'
                    ? 'bg-green-50 text-green-800 border border-green-200'
                    : 'bg-red-50 text-red-800 border border-red-200'
                }`}
              >
                {uploadStatus.message}
              </div>
            )}
          </div>

          {/* Instructions */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900 mb-3">Setup Instructions</h2>
            <ol className="list-decimal list-inside space-y-2 text-sm text-gray-600">
              <li>Create a Facebook App at <a href="https://developers.facebook.com/apps/" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">developers.facebook.com</a></li>
              <li>Add your Facebook Page to the app</li>
              <li>Generate a Page Access Token with <code className="bg-gray-100 px-1 py-0.5 rounded">pages_manage_posts</code> and <code className="bg-gray-100 px-1 py-0.5 rounded">pages_read_engagement</code> permissions</li>
              <li>Find your Page ID from your Facebook Page settings or use the Graph API Explorer</li>
              <li>Enter your credentials above and upload your video</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  )
}
