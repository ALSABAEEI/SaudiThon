import { NextRequest, NextResponse } from 'next/server'
import { hackathonService } from '@/services'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params
    
    // Check if we should increment view count
    const incrementView = request.headers.get('x-increment-view') === 'true'
    
    const hackathon = await hackathonService.getBySlug(slug, incrementView)
    
    if (!hackathon) {
      return NextResponse.json(
        { error: 'Hackathon not found' },
        { status: 404 }
      )
    }
    
    // Only return published hackathons for public access
    if (hackathon.status !== 'PUBLISHED' || !hackathon.isPublished) {
      return NextResponse.json(
        { error: 'Hackathon not found' },
        { status: 404 }
      )
    }
    
    return NextResponse.json(hackathon)
  } catch (error) {
    console.error('Error fetching hackathon:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
