import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { organizationService, hackathonService } from '@/services'
import { updateOrganizationSchema, createHackathonSchema } from '@/lib/validations'
import { ZodError } from 'zod'

// Get organization details
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const organization = await organizationService.getById(id)
    
    if (!organization) {
      return NextResponse.json(
        { error: 'Organization not found' },
        { status: 404 }
      )
    }
    
    return NextResponse.json(organization)
  } catch (error) {
    console.error('Error fetching organization:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// Update organization
export async function PATCH(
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
    
    const { id } = await params
    
    // Check if user is owner or admin of the organization
    const isOwnerOrAdmin = await organizationService.isOwnerOrAdmin(id, session.user.id)
    if (!isOwnerOrAdmin && session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      )
    }
    
    const body = await request.json()
    const data = updateOrganizationSchema.parse(body)
    
    const organization = await organizationService.update(id, data)
    
    return NextResponse.json(organization)
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.issues },
        { status: 400 }
      )
    }
    
    console.error('Error updating organization:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// Delete organization
export async function DELETE(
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
    
    const { id } = await params
    
    // Check if user is owner of the organization
    const isOwnerOrAdmin = await organizationService.isOwnerOrAdmin(id, session.user.id)
    if (!isOwnerOrAdmin && session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      )
    }
    
    await organizationService.delete(id)
    
    return NextResponse.json({ message: 'Organization deleted' })
  } catch (error) {
    console.error('Error deleting organization:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
