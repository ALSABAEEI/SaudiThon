import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { bookmarkService } from '@/services'

export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    const { hackathonId } = await request.json()
    
    if (!hackathonId) {
      return NextResponse.json(
        { error: 'hackathonId is required' },
        { status: 400 }
      )
    }
    
    const result = await bookmarkService.toggle(session.user.id, hackathonId)
    
    return NextResponse.json(result)
  } catch (error) {
    console.error('Error toggling bookmark:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await auth()
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    const bookmarks = await bookmarkService.getByUserId(session.user.id)
    
    return NextResponse.json(bookmarks)
  } catch (error) {
    console.error('Error fetching bookmarks:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
