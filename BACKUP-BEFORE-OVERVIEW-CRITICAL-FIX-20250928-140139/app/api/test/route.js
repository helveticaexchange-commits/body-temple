import { NextResponse } from 'next/server'

async function handleRoute(request) {
  return NextResponse.json({ message: "Test API working", timestamp: new Date().toISOString() })
}

export { handleRoute as GET, handleRoute as POST, handleRoute as PUT, handleRoute as DELETE, handleRoute as OPTIONS }