import { NextRequest, NextResponse } from 'next/server'
import axios from 'axios'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const videoFile = formData.get('video') as File
    const accessToken = formData.get('accessToken') as string
    const pageId = formData.get('pageId') as string
    const title = formData.get('title') as string
    const description = formData.get('description') as string

    if (!videoFile || !accessToken || !pageId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Convert File to Buffer
    const arrayBuffer = await videoFile.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    // Step 1: Initialize upload session
    const initResponse = await axios.post(
      `https://graph.facebook.com/v18.0/${pageId}/videos`,
      {
        upload_phase: 'start',
        file_size: buffer.length,
      },
      {
        params: {
          access_token: accessToken,
        },
      }
    )

    const uploadSessionId = initResponse.data.upload_session_id

    // Step 2: Upload video in chunks
    const chunkSize = 1024 * 1024 * 4 // 4MB chunks
    let startOffset = 0

    while (startOffset < buffer.length) {
      const endOffset = Math.min(startOffset + chunkSize, buffer.length)
      const chunk = buffer.slice(startOffset, endOffset)

      const chunkFormData = new FormData()
      chunkFormData.append('upload_phase', 'transfer')
      chunkFormData.append('start_offset', startOffset.toString())
      chunkFormData.append('upload_session_id', uploadSessionId)
      chunkFormData.append('video_file_chunk', new Blob([chunk]))

      await axios.post(
        `https://graph.facebook.com/v18.0/${pageId}/videos`,
        chunkFormData,
        {
          params: {
            access_token: accessToken,
          },
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      )

      startOffset = endOffset
    }

    // Step 3: Finalize upload
    const finalizeData: any = {
      upload_phase: 'finish',
      upload_session_id: uploadSessionId,
    }

    if (title) {
      finalizeData.title = title
    }

    if (description) {
      finalizeData.description = description
    }

    const finalResponse = await axios.post(
      `https://graph.facebook.com/v18.0/${pageId}/videos`,
      finalizeData,
      {
        params: {
          access_token: accessToken,
        },
      }
    )

    return NextResponse.json({
      success: true,
      id: finalResponse.data.id,
      message: 'Video uploaded successfully',
    })
  } catch (error: any) {
    console.error('Upload error:', error.response?.data || error.message)

    return NextResponse.json(
      {
        error: error.response?.data?.error?.message || 'Failed to upload video',
        details: error.response?.data || error.message,
      },
      { status: 500 }
    )
  }
}
