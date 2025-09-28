'use client'

import React, { useEffect, useRef } from 'react'
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { DollarSign, Calendar } from 'lucide-react'

export default function DashboardCharts({ 
  revenueData = [], 
  bookingsData = []
}) {

  const chartRef = useRef(null)

  // Colors for Body Temple theme
  const colors = {
    primary: '#046A38',
    success: '#10B981'
  }

  // Format currency
  const formatCurrency = (value) => {
    return new Intl.NumberFormat('fr-CH', {
      style: 'currency',
      currency: 'CHF',
      minimumFractionDigits: 2
    }).format(value)
  }

  // Trigger resize on mount to avoid invisible charts
  useEffect(() => {
    const timer = setTimeout(() => {
      if (window.dispatchEvent) {
        window.dispatchEvent(new Event('resize'))
      }
    }, 100)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="grid gap-6 md:grid-cols-2">
      
      {/* Bookings per Day Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Calendar className="h-4 w-4" style={{ color: colors.success }} />
            Bookings per day
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div style={{ height: '320px' }} ref={chartRef}>
            {bookingsData && bookingsData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={bookingsData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e0e4e7" />
                  <XAxis 
                    dataKey="date" 
                    stroke="#6b7280" 
                    fontSize={12}
                    tickLine={false}
                  />
                  <YAxis 
                    stroke="#6b7280" 
                    fontSize={12}
                    tickLine={false}
                  />
                  <Tooltip 
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-white p-3 border rounded-lg shadow-lg">
                            <p className="font-medium">{label}</p>
                            <p style={{ color: colors.success }}>
                              Bookings: {payload[0].value}
                            </p>
                          </div>
                        )
                      }
                      return null
                    }}
                  />
                  <Bar 
                    dataKey="bookings" 
                    fill={colors.success} 
                    radius={[4, 4, 0, 0]}
                    maxBarSize={60}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-gray-500">
                <div className="text-center">
                  <Calendar className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                  <p className="font-medium">No booking data</p>
                  <p className="text-sm">Booking trends will appear here</p>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Revenue per Day Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <DollarSign className="h-4 w-4" style={{ color: colors.primary }} />
            Revenue per day
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div style={{ height: '320px' }}>
            {revenueData && revenueData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={revenueData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e0e4e7" />
                  <XAxis 
                    dataKey="date" 
                    stroke="#6b7280" 
                    fontSize={12}
                    tickLine={false}
                  />
                  <YAxis 
                    stroke="#6b7280" 
                    fontSize={12}
                    tickLine={false}
                    tickFormatter={(value) => `CHF ${value}`}
                  />
                  <Tooltip 
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-white p-3 border rounded-lg shadow-lg">
                            <p className="font-medium">{label}</p>
                            <p style={{ color: colors.primary }}>
                              Revenue: {formatCurrency(payload[0].value)}
                            </p>
                          </div>
                        )
                      }
                      return null
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke={colors.primary} 
                    strokeWidth={3}
                    dot={{ fill: colors.primary, strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, stroke: colors.primary, strokeWidth: 2 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-gray-500">
                <div className="text-center">
                  <DollarSign className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                  <p className="font-medium">No revenue data</p>
                  <p className="text-sm">Revenue trends will appear here</p>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

    </div>
  )
}