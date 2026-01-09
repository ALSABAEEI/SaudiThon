import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { organizationService, hackathonService } from '@/services'
import { createHackathonSchema, updateHackathonSchema } from '@/lib/validations'
import { ZodError } from 'zod'

// Get all hackathons for an organization
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    const { id } = await params
    
    // Check if user is a member of the organization
    const isMember = session?.user 
      ? await organizationService.isMember(id, session.user.id)
      : false
    
    // Members and admins see all hackathons, public only sees published
    const includeAll = isMember || session?.user?.role === 'ADMIN'
    
    const hackathons = await hackathonService.getByOrganization(id, includeAll)
    
    return NextResponse.json(hackathons)
  } catch (error) {
    console.error('Error fetching organization hackathons:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// Create a new hackathon for the organization
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    const { id: organizationId } = await params
    
    // Check if user is owner or admin of the organization
    const isOwnerOrAdmin = await organizationService.isOwnerOrAdmin(organizationId, session.user.id)
    if (!isOwnerOrAdmin) {
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      )
    }
    
    const body = await request.json()
    const data = createHackathonSchema.parse(body)
    
    const hackathon = await hackathonService.create(organizationId, data)
    
    return NextResponse.json(hackathon, { status: 201 })
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.issues },
        { status: 400 }
      )
    }
    
    console.error('Error creating hackathon:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
