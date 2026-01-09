import { NextResponse } from 'next/server'
import { hackathonService } from '@/services'

export async function GET() {
  try {
    const hackathons = await hackathonService.getFeatured(6)
    return NextResponse.json(hackathons)
  } catch (error) {
    console.error('Error fetching featured hackathons:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
