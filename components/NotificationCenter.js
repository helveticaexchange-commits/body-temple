'use client'

import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { 
  Bell, 
  BellRing, 
  Clock, 
  AlertCircle, 
  CheckCircle, 
  X, 
  Eye,
  Calendar,
  User,
  Mail,
  Phone,
  Settings,
  Trash2
} from 'lucide-react'

export default function NotificationCenter({ 
  pendingBookings = [], 
  onNotificationClick, 
  onMarkAsRead,
  onNotificationSettings 
}) {
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [showNotifications, setShowNotifications] = useState(false)
  const [readNotifications, setReadNotifications] = useState(new Set()) // Track read notifications persistently
  const [showSettings, setShowSettings] = useState(false)
  const [notificationSettings, setNotificationSettings] = useState({
    pendingBookings: true,
    newBookings: true,
    cancellations: true,
    modifications: true,
    soundEnabled: true,
    emailAlerts: false
  })

  useEffect(() => {
    generateNotifications()
  }, [pendingBookings])

  const generateNotifications = () => {
    const newNotifications = []

    // Notifications for pending bookings
    if (notificationSettings.pendingBookings) {
      pendingBookings.forEach(booking => {
        const notificationId = `pending-${booking.id}`
        
        // Skip if already read
        if (readNotifications.has(notificationId)) {
          return
        }
        
        const bookingDate = new Date(booking.date || booking.createdAt)
        const hoursUntilBooking = (bookingDate - new Date()) / (1000 * 60 * 60)
        
        // Alert if booking is within 24 hours and still pending
        if (hoursUntilBooking <= 24 && hoursUntilBooking > 0) {
          newNotifications.push({
            id: notificationId,
            type: 'warning',
            title: 'Réservation en attente urgente',
            message: `${booking.clientDisplayName || booking.clientName} - ${booking.serviceName || booking.treatmentId}`,
            time: `Dans ${Math.floor(hoursUntilBooking)}h`,
            booking: booking,
            priority: 'high',
            timestamp: new Date(),
            read: false
          })
        } else if (booking.status === 'pending') {
          newNotifications.push({
            id: notificationId,
            type: 'info',
            title: 'Réservation en attente',
            message: `${booking.clientDisplayName || booking.clientName} - ${booking.serviceName || booking.treatmentId}`,
            time: new Date(booking.createdAt).toLocaleDateString('fr-FR'),
            booking: booking,
            priority: 'medium',
            timestamp: new Date(booking.createdAt),
            read: false
          })
        }
      })
    }

    // Sort by priority and timestamp
    newNotifications.sort((a, b) => {
      const priorityOrder = { high: 3, medium: 2, low: 1 }
      if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
        return priorityOrder[b.priority] - priorityOrder[a.priority]
      }
      return new Date(b.timestamp) - new Date(a.timestamp)
    })

    setNotifications(newNotifications)
    setUnreadCount(newNotifications.filter(n => !n.read).length)
    
    console.log('🔔 NOTIFICATIONS GENERATED:', {
      total: newNotifications.length,
      unread: newNotifications.filter(n => !n.read).length,
      readSet: readNotifications.size
    })
  }

  const getNotificationIcon = (type, priority) => {
    if (priority === 'high') {
      return <AlertCircle className="h-4 w-4 text-red-500" />
    }
    
    switch (type) {
      case 'warning': return <Clock className="h-4 w-4 text-amber-500" />
      case 'success': return <CheckCircle className="h-4 w-4 text-green-500" />
      case 'info': return <Bell className="h-4 w-4 text-blue-500" />
      default: return <Bell className="h-4 w-4 text-gray-500" />
    }
  }

  const getNotificationColor = (type, priority) => {
    if (priority === 'high') {
      return 'border-red-200 bg-red-50 hover:bg-red-100'
    }
    
    switch (type) {
      case 'warning': return 'border-amber-200 bg-amber-50 hover:bg-amber-100'
      case 'success': return 'border-green-200 bg-green-50 hover:bg-green-100'
      case 'info': return 'border-blue-200 bg-blue-50 hover:bg-blue-100'
      default: return 'border-gray-200 bg-gray-50 hover:bg-gray-100'
    }
  }

  const markAsRead = (notificationId) => {
    console.log('📖 MARKING AS READ:', notificationId)
    
    // Add to persistent read set
    setReadNotifications(prev => new Set([...prev, notificationId]))
    
    // Update notifications state
    setNotifications(prev => prev.map(notification => 
      notification.id === notificationId 
        ? { ...notification, read: true }
        : notification
    ))
    
    // Update unread count
    setUnreadCount(prev => Math.max(0, prev - 1))
    
    // Call parent callback
    onMarkAsRead && onMarkAsRead(notificationId)
    
    // Persist to localStorage for session persistence
    try {
      const currentReadSet = JSON.parse(localStorage.getItem('admin-read-notifications') || '[]')
      const updatedReadSet = [...new Set([...currentReadSet, notificationId])]
      localStorage.setItem('admin-read-notifications', JSON.stringify(updatedReadSet))
      console.log('💾 READ STATUS PERSISTED TO LOCALSTORAGE')
    } catch (error) {
      console.log('⚠️ Could not persist read status:', error.message)
    }
  }

  const markAllAsRead = () => {
    console.log('📖 MARKING ALL AS READ')
    
    const allNotificationIds = notifications.map(n => n.id)
    
    // Add all to persistent read set
    setReadNotifications(prev => new Set([...prev, ...allNotificationIds]))
    
    // Update all notifications as read
    setNotifications(prev => prev.map(n => ({ ...n, read: true })))
    setUnreadCount(0)
    
    // Persist to localStorage
    try {
      const currentReadSet = JSON.parse(localStorage.getItem('admin-read-notifications') || '[]')
      const updatedReadSet = [...new Set([...currentReadSet, ...allNotificationIds])]
      localStorage.setItem('admin-read-notifications', JSON.stringify(updatedReadSet))
      console.log('💾 ALL READ STATUS PERSISTED TO LOCALSTORAGE')
    } catch (error) {
      console.log('⚠️ Could not persist read status:', error.message)
    }
  }

  // Load read notifications from localStorage on mount
  useEffect(() => {
    try {
      const savedReadNotifications = JSON.parse(localStorage.getItem('admin-read-notifications') || '[]')
      setReadNotifications(new Set(savedReadNotifications))
      console.log('📖 LOADED READ NOTIFICATIONS FROM LOCALSTORAGE:', savedReadNotifications.length)
    } catch (error) {
      console.log('⚠️ Could not load read status from localStorage:', error.message)
    }
  }, [])

  return (
    <div className="relative">
      {/* Notification Bell */}
      <Button
        variant="outline"
        size="sm"
        onClick={() => setShowNotifications(!showNotifications)}
        className="relative"
      >
        <BellRing className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
            {unreadCount}
          </span>
        )}
      </Button>

      {/* Notifications Dropdown */}
      {showNotifications && (
        <div className="absolute right-0 top-12 w-96 bg-white border rounded-lg shadow-xl z-50 max-h-96 overflow-y-auto">
          <div className="sticky top-0 bg-white border-b p-4 flex justify-between items-center">
            <h3 className="font-semibold text-gray-900">
              Notifications ({unreadCount} non lues)
            </h3>
            <div className="flex space-x-2">
              <Button size="sm" variant="outline" onClick={onNotificationSettings}>
                <Settings className="h-3 w-3" />
              </Button>
              <Button size="sm" variant="outline" onClick={() => setShowNotifications(false)}>
                <X className="h-3 w-3" />
              </Button>
            </div>
          </div>

          <div className="max-h-80 overflow-y-auto">
            {notifications.length > 0 ? (
              notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`p-4 border-b cursor-pointer transition-colors ${getNotificationColor(notification.type, notification.priority)} ${!notification.read ? 'font-medium' : 'opacity-75'}`}
                  onClick={() => {
                    markAsRead(notification.id)
                    onNotificationClick && onNotificationClick(notification.booking)
                    setShowNotifications(false)
                  }}
                >
                  <div className="flex items-start space-x-3">
                    {getNotificationIcon(notification.type, notification.priority)}
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {notification.title}
                        </p>
                        <span className="text-xs text-gray-500 flex-shrink-0 ml-2">
                          {notification.time}
                        </span>
                      </div>
                      <p className="text-xs text-gray-600 mt-1">
                        {notification.message}
                      </p>
                      {notification.booking && (
                        <div className="mt-2 flex items-center space-x-4 text-xs text-gray-500">
                          <span>📅 {notification.booking.displayDate}</span>
                          <span>🕒 {notification.booking.displayTime}</span>
                          <span>💰 {notification.booking.displayPrice}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-gray-500">
                <Bell className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>Aucune notification</p>
                <p className="text-sm">Les alertes apparaîtront ici</p>
              </div>
            )}
          </div>

          {notifications.length > 0 && (
            <div className="sticky bottom-0 bg-gray-50 border-t p-3 text-center">
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  setNotifications(prev => prev.map(n => ({ ...n, read: true })))
                  setUnreadCount(0)
                }}
                className="text-xs"
              >
                Marquer toutes comme lues
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// Notification Types Helper
export const NotificationTypes = {
  PENDING_BOOKING: 'pending_booking',
  NEW_BOOKING: 'new_booking',
  BOOKING_CANCELLED: 'booking_cancelled',
  BOOKING_MODIFIED: 'booking_modified',
  PAYMENT_RECEIVED: 'payment_received',
  SYSTEM_ALERT: 'system_alert'
}