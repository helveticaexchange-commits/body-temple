'use client'

import React from 'react'
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  ComposedChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Calendar, 
  Target,
  Award,
  AlertTriangle,
  Info,
  CheckCircle,
  Eye,
  Zap,
  BarChart3
} from 'lucide-react'

export default function MonthlyComparisonCharts({ 
  monthlyData = [], 
  performanceMetrics = {}, 
  insights = [],
  seasonalData = {},
  summary = {}
}) {

  const colors = {
    primary: '#046A38',
    secondary: '#D4AF37', 
    success: '#10B981',
    warning: '#F59E0B',
    danger: '#EF4444',
    info: '#3B82F6'
  }

  // SAFETY CHECK: Return early if no data
  if (!performanceMetrics || !performanceMetrics.quarterComparison) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="p-8 text-center">
            <div className="text-gray-500">
              <BarChart3 className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p className="text-lg font-medium">Analytics en préparation</p>
              <p className="text-sm">Les données de comparaison se chargeront automatiquement</p>
              <p className="text-xs mt-2 text-blue-600">
                💡 Tip: Attendez que toutes les données se chargent ou actualisez la page
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // SAFETY CHECK: Ensure quarterComparison has required structure
  const quarterComparison = performanceMetrics.quarterComparison || {
    current: { revenue: 0, bookings: 0, months: [] },
    previous: { revenue: 0, bookings: 0, months: [] }
  }

  const getInsightIcon = (type) => {
    switch (type) {
      case 'success': return <CheckCircle className="h-5 w-5 text-green-600" />
      case 'warning': return <AlertTriangle className="h-5 w-5 text-amber-600" />
      case 'info': return <Info className="h-5 w-5 text-blue-600" />
      default: return <Eye className="h-5 w-5 text-gray-600" />
    }
  }

  const getInsightColor = (type) => {
    switch (type) {
      case 'success': return 'bg-green-50 border-green-200 text-green-800'
      case 'warning': return 'bg-amber-50 border-amber-200 text-amber-800'
      case 'info': return 'bg-blue-50 border-blue-200 text-blue-800'
      default: return 'bg-gray-50 border-gray-200 text-gray-800'
    }
  }

  const getTrendIcon = (growth) => {
    if (growth > 5) return <TrendingUp className="h-4 w-4 text-green-600" />
    if (growth < -5) return <TrendingDown className="h-4 w-4 text-red-600" />
    return <div className="h-4 w-4 rounded-full bg-gray-400"></div>
  }

  const formatCurrency = (amount) => `CHF ${amount.toLocaleString()}`

  return (
    <div className="space-y-6">
      {/* Global Totals Summary - AVEC EXPLICATIONS CLAIRES */}
      <div className="mb-6">
        <div className="bg-gradient-to-r from-blue-50 to-green-50 p-4 rounded-lg border border-blue-200 mb-6">
          <h3 className="text-lg font-semibold text-blue-800 mb-2 flex items-center gap-2">
            <Eye className="h-5 w-5" />
            📊 Explication des Totaux
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="bg-white p-3 rounded border">
              <div className="font-medium text-blue-700 mb-1">💰 Total Global (en haut)</div>
              <p className="text-blue-600">
                <strong>CHF {(performanceMetrics.globalTotals?.totalRevenue || 0).toLocaleString()}</strong> = 
                Historique complet depuis le début
              </p>
              <p className="text-xs text-gray-600 mt-1">
                Inclut toutes les réservations payées de tous les mois
              </p>
            </div>
            <div className="bg-white p-3 rounded border">
              <div className="font-medium text-green-700 mb-1">📅 Période Récente (graphiques)</div>
              <p className="text-green-600">
                <strong>CHF {performanceMetrics.quarterComparison?.current?.revenue || 0}</strong> = 
                Seulement les 3 derniers mois
              </p>
              <p className="text-xs text-gray-600 mt-1">
                Utilisé pour mesurer la croissance récente
              </p>
            </div>
          </div>
          <div className="mt-3 p-2 bg-blue-100 rounded text-blue-800 text-xs">
            💡 <strong>Pourquoi la différence ?</strong> Le total global inclut l'historique complet, 
            tandis que les comparaisons se focalisent sur les périodes récentes pour analyser les tendances.
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="bg-gradient-to-br from-green-50 to-emerald-100 border-green-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-3xl font-bold text-green-700">
                    {performanceMetrics.globalTotals?.totalBookings || 0}
                  </div>
                  <p className="text-sm text-green-600">Total Réservations</p>
                  <p className="text-xs text-gray-600">
                    <strong>{performanceMetrics.globalTotals?.totalConfirmedBookings || 0}</strong> confirmées/payées
                  </p>
                  <p className="text-xs text-gray-500">
                    📅 Historique complet
                  </p>
                </div>
                <Calendar className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-3xl font-bold text-blue-700">
                    CHF {(performanceMetrics.globalTotals?.totalRevenue || 0).toLocaleString()}
                  </div>
                  <p className="text-sm text-blue-600">Revenus Totaux</p>
                  <p className="text-xs text-gray-600">
                    Toutes réservations payées
                  </p>
                  <p className="text-xs text-gray-500">
                    💰 Depuis le début
                  </p>
                </div>
                <DollarSign className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-amber-50 to-orange-100 border-amber-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-3xl font-bold text-amber-700">
                    {performanceMetrics.globalTotals?.totalPendingBookings || 0}
                  </div>
                  <p className="text-sm text-amber-600">En Attente</p>
                  <p className="text-xs text-gray-600">
                    Nécessitent attention
                  </p>
                  <p className="text-xs text-gray-500">
                    ⏰ Action requise
                  </p>
                </div>
                <AlertTriangle className="h-8 w-8 text-amber-600" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-3xl font-bold text-purple-700">
                    CHF {performanceMetrics.globalTotals?.totalRevenue && performanceMetrics.globalTotals?.totalConfirmedBookings ? 
                      Math.round(performanceMetrics.globalTotals.totalRevenue / performanceMetrics.globalTotals.totalConfirmedBookings) : 0}
                  </div>
                  <p className="text-sm text-purple-600">Valeur Moyenne</p>
                  <p className="text-xs text-gray-600">
                    Par réservation payée
                  </p>
                  <p className="text-xs text-gray-500">
                    📈 Panier moyen
                  </p>
                </div>
                <Target className="h-8 w-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Performance Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-green-50 to-emerald-100 border-green-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-green-700">
                  {summary.averageGrowthRate || 0}%
                </div>
                <p className="text-sm text-green-600">Croissance Moyenne</p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-blue-700">
                  {summary.bestPerformingMonth || 'N/A'}
                </div>
                <p className="text-sm text-blue-600">Meilleur Mois</p>
              </div>
              <Award className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-purple-700">
                  {formatCurrency(summary.predictedNextMonth || 0)}
                </div>
                <p className="text-sm text-purple-600">Prédiction Mois Prochain</p>
              </div>
              <Target className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-amber-50 to-orange-100 border-amber-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-amber-700">
                  {summary.totalMonths || 0}
                </div>
                <p className="text-sm text-amber-600">Mois Analysés</p>
              </div>
              <Calendar className="h-8 w-8 text-amber-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Revenue & Bookings Trend */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5" style={{ color: colors.primary }} />
            Évolution Mensuelle - Revenus & Réservations (12 mois)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <ComposedChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e0e4e7" />
              <XAxis 
                dataKey="month" 
                stroke="#6b7280"
                fontSize={12}
              />
              <YAxis 
                yAxisId="revenue"
                orientation="left"
                stroke="#6b7280"
                fontSize={12}
                tickFormatter={(value) => `CHF ${value}`}
              />
              <YAxis 
                yAxisId="bookings"
                orientation="right"
                stroke="#6b7280"
                fontSize={12}
              />
              <Tooltip 
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload
                    return (
                      <div className="bg-white p-4 border rounded-lg shadow-lg">
                        <p className="font-medium mb-2">{label}</p>
                        <div className="space-y-1 text-sm">
                          <p style={{ color: colors.primary }}>
                            Revenus: {formatCurrency(data.revenue)}
                          </p>
                          <p style={{ color: colors.secondary }}>
                            Réservations: {data.totalBookings}
                          </p>
                          <p className="text-gray-600">
                            Valeur moyenne: {formatCurrency(data.averageBookingValue)}
                          </p>
                          <p className="text-gray-600">
                            Taux conversion: {data.conversionRate}%
                          </p>
                        </div>
                      </div>
                    )
                  }
                  return null
                }}
              />
              <Legend />
              
              <Area 
                yAxisId="revenue"
                type="monotone" 
                dataKey="revenue" 
                fill={colors.primary}
                fillOpacity={0.3}
                stroke={colors.primary}
                strokeWidth={3}
                name="Revenus (CHF)"
              />
              
              <Bar 
                yAxisId="bookings"
                dataKey="totalBookings" 
                fill={colors.secondary}
                fillOpacity={0.8}
                name="Réservations"
                radius={[4, 4, 0, 0]}
              />
              
              <Line 
                yAxisId="bookings"
                type="monotone" 
                dataKey="conversionRate" 
                stroke={colors.info}
                strokeWidth={2}
                dot={{ fill: colors.info, strokeWidth: 2, r: 4 }}
                name="Taux Conversion (%)"
              />
            </ComposedChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Quarter Comparison */}
      {performanceMetrics.quarterComparison && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-amber-600" />
                Comparaison de Périodes Récentes
              </CardTitle>
              <CardDescription>
                Comparaison entre deux périodes de 3 mois pour analyser l'évolution
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                    <div className="text-lg font-bold text-green-700">
                      {formatCurrency(performanceMetrics.quarterComparison.current.revenue)}
                    </div>
                    <p className="text-sm text-green-600">Période Récente (3 mois)</p>
                    <p className="text-xs text-gray-600">
                      <strong>{performanceMetrics.quarterComparison.current.bookings}</strong> réservations
                    </p>
                    <p className="text-xs text-blue-600">
                      📅 {performanceMetrics.quarterComparison.current.months?.join(', ')}
                    </p>
                    <p className="text-xs text-green-700 bg-green-100 px-2 py-1 rounded mt-2">
                      💡 Période la plus récente pour comparaison
                    </p>
                  </div>
                  
                  <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                    <div className="text-lg font-bold text-gray-700">
                      {formatCurrency(performanceMetrics.quarterComparison.previous.revenue)}
                    </div>
                    <p className="text-sm text-gray-600">Période Antérieure (3 mois)</p>
                    <p className="text-xs text-gray-600">
                      <strong>{performanceMetrics.quarterComparison.previous.bookings}</strong> réservations
                    </p>
                    <p className="text-xs text-blue-600">
                      📅 {performanceMetrics.quarterComparison.previous.months?.join(', ')}
                    </p>
                    <p className="text-xs text-gray-600 bg-gray-100 px-2 py-1 rounded mt-2">
                      📊 Période de référence pour mesurer croissance
                    </p>
                  </div>
                </div>
                
                {/* Growth Calculation - AVEC EXPLICATIONS */}
                {performanceMetrics.quarterComparison.previous.revenue > 0 && (
                  <div className="bg-white p-4 rounded-lg border-2 border-blue-200">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-gray-800">Évolution entre les deux périodes</span>
                      <div className="flex items-center gap-2">
                        {getTrendIcon(
                          Math.round(((performanceMetrics.quarterComparison.current.revenue - performanceMetrics.quarterComparison.previous.revenue) / performanceMetrics.quarterComparison.previous.revenue) * 100)
                        )}
                        <span className={`font-bold text-lg ${
                          performanceMetrics.quarterComparison.current.revenue > performanceMetrics.quarterComparison.previous.revenue ? 
                          'text-green-600' : 'text-red-600'
                        }`}>
                          {Math.round(((performanceMetrics.quarterComparison.current.revenue - performanceMetrics.quarterComparison.previous.revenue) / performanceMetrics.quarterComparison.previous.revenue) * 100)}%
                        </span>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600">
                      💡 <strong>Explication :</strong> Cette croissance compare la période récente avec la période antérieure.
                      Une croissance positive indique une amélioration des performances.
                    </p>
                  </div>
                )}
                
                {/* Si pas de données antérieures */}
                {performanceMetrics.quarterComparison.previous.revenue === 0 && (
                  <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                    <div className="flex items-center gap-2 text-yellow-800">
                      <Info className="h-5 w-5" />
                      <span className="font-medium">Période de référence vide</span>
                    </div>
                    <p className="text-sm text-yellow-700 mt-2">
                      La période antérieure ({performanceMetrics.quarterComparison.previous.months?.join(', ')}) 
                      n'a aucune réservation, donc pas de comparaison de croissance possible.
                    </p>
                    <p className="text-xs text-yellow-600 mt-1">
                      💡 Normal si vous venez de commencer ou après une pause d'activité
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Seasonal Analysis */}
          <Card>
            <CardHeader>
              <CardTitle>Analyse Saisonnière</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {Object.entries(seasonalData).map(([season, data]) => {
                  const seasonNames = {
                    spring: 'Printemps',
                    summer: 'Été', 
                    autumn: 'Automne',
                    winter: 'Hiver'
                  }
                  
                  const seasonColors = {
                    spring: 'bg-green-100 text-green-800',
                    summer: 'bg-yellow-100 text-yellow-800',
                    autumn: 'bg-orange-100 text-orange-800',
                    winter: 'bg-blue-100 text-blue-800'
                  }
                  
                  return (
                    <div key={season} className="flex items-center justify-between p-3 bg-white rounded border">
                      <div className="flex items-center gap-3">
                        <Badge className={seasonColors[season]}>
                          {seasonNames[season]}
                        </Badge>
                        <div>
                          <div className="font-medium">{formatCurrency(data.revenue || 0)}</div>
                          <div className="text-sm text-gray-600">{data.bookings || 0} réservations</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-medium">{formatCurrency(data.averageMonthlyRevenue || 0)}</div>
                        <div className="text-xs text-gray-500">moy./mois</div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Business Insights */}
      {insights.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-indigo-600" />
              Insights Business & Recommandations
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {insights.map((insight, index) => (
                <div key={index} className={`p-4 rounded-lg border ${getInsightColor(insight.type)}`}>
                  <div className="flex items-start gap-3">
                    {getInsightIcon(insight.type)}
                    <div className="flex-1">
                      <h4 className="font-semibold mb-1">{insight.title}</h4>
                      <p className="text-sm mb-2">{insight.message}</p>
                      <p className="text-xs opacity-80 italic">
                        💡 Recommandation : {insight.recommendation}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Growth Rate Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-green-600" />
            Taux de Croissance Mensuel
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={monthlyData.filter(m => m.revenueGrowth !== 0)}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e0e4e7" />
              <XAxis dataKey="month" stroke="#6b7280" fontSize={12} />
              <YAxis 
                stroke="#6b7280" 
                fontSize={12}
                tickFormatter={(value) => `${value}%`}
              />
              <ReferenceLine y={0} stroke="#6b7280" strokeDasharray="2 2" />
              <Tooltip 
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload
                    return (
                      <div className="bg-white p-3 border rounded-lg shadow-lg">
                        <p className="font-medium mb-2">{label}</p>
                        <p style={{ color: data.revenueGrowth > 0 ? colors.success : colors.danger }}>
                          Croissance revenus: {data.revenueGrowth}%
                        </p>
                        <p style={{ color: data.bookingGrowth > 0 ? colors.success : colors.danger }}>
                          Croissance réservations: {data.bookingGrowth}%
                        </p>
                        <p className="text-sm text-gray-600">
                          Tendance: {data.trend === 'growing' ? '📈 Croissance' : 
                                   data.trend === 'declining' ? '📉 Déclin' : '➡️ Stable'}
                        </p>
                      </div>
                    )
                  }
                  return null
                }}
              />
              <Bar 
                dataKey="revenueGrowth" 
                fill={(entry) => entry.revenueGrowth > 0 ? colors.success : colors.danger}
                radius={[4, 4, 0, 0]}
              >
                {monthlyData.map((entry, index) => (
                  <Bar key={`cell-${index}`} fill={entry.revenueGrowth > 0 ? colors.success : colors.danger} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Performance Trends Table */}
      <Card>
        <CardHeader>
          <CardTitle>Tableau de Performance Détaillé</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left p-3 font-medium">Mois</th>
                  <th className="text-right p-3 font-medium">Revenus</th>
                  <th className="text-right p-3 font-medium">Croissance</th>
                  <th className="text-right p-3 font-medium">Réservations</th>
                  <th className="text-right p-3 font-medium">Valeur Moy.</th>
                  <th className="text-right p-3 font-medium">Conversion</th>
                  <th className="text-center p-3 font-medium">Tendance</th>
                </tr>
              </thead>
              <tbody>
                {monthlyData.slice(-6).map((month, index) => (
                  <tr key={index} className={`border-b hover:bg-gray-50 ${index % 2 === 0 ? 'bg-white' : 'bg-gray-25'}`}>
                    <td className="p-3 font-medium">{month.month}</td>
                    <td className="p-3 text-right font-mono">{formatCurrency(month.revenue)}</td>
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        {getTrendIcon(month.revenueGrowth)}
                        <span className={month.revenueGrowth > 0 ? 'text-green-600' : month.revenueGrowth < 0 ? 'text-red-600' : 'text-gray-600'}>
                          {month.revenueGrowth}%
                        </span>
                      </div>
                    </td>
                    <td className="p-3 text-right">{month.totalBookings}</td>
                    <td className="p-3 text-right font-mono">{formatCurrency(month.averageBookingValue)}</td>
                    <td className="p-3 text-right">{month.conversionRate}%</td>
                    <td className="p-3 text-center">
                      <Badge className={
                        month.trend === 'growing' ? 'bg-green-100 text-green-800' :
                        month.trend === 'declining' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }>
                        {month.trend === 'growing' ? '📈 Croissance' :
                         month.trend === 'declining' ? '📉 Déclin' :
                         '➡️ Stable'}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}