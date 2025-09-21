'use client'

import React from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { CalendarDays } from 'lucide-react'

export default function CalendarTest() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-emerald-900/20 to-slate-900">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card className="bg-white/10 border-emerald-500/30 backdrop-blur-sm">
          <CardContent className="p-12 text-center">
            <CalendarDays className="h-16 w-16 text-emerald-400 mx-auto mb-6" />
            <h2 className="text-2xl font-bold text-white mb-4">🎉 TEST CALENDAR PAGE WORKS!</h2>
            <p className="text-slate-300 mb-6">
              This confirms that new files can be deployed successfully.
              If you see this, the deployment system is working correctly.
            </p>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}