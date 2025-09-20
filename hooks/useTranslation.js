import { useState, useEffect } from 'react'

const translations = {
  fr: {
    // Dashboard
    dashboard: 'Tableau de bord',
    calendar: 'Calendrier',
    billing: 'Facturation',
    profile: 'Profil',
    notifications: 'Notifications',
    bookRoom: 'Réserver une salle',
    bookRoomNow: 'Réserver maintenant',
    viewSchedule: 'Voir le planning',
    viewAll: 'Voir tout',
    welcomeBack: 'Bon retour',
    manageReservations: 'Gérez vos réservations de salles et accédez à tous les services professionnels',
    
    // Credits and Stats
    availableCredits: 'Crédits disponibles',
    thisMonth: 'Ce mois',
    today: 'Aujourd\'hui',
    status: 'Statut',
    upcomingBookings: 'Réservations à venir',
    noUpcomingBookings: 'Aucune réservation à venir',
    
    // Profile
    profileSettings: 'Paramètres du Profil',
    changePassword: 'Changer le Mot de Passe',
    resetPassword: 'Réinitialiser le Mot de Passe',
    resetPasswordByEmail: 'Réinitialiser par Email',
    updateProfile: 'Mettre à Jour le Profil',
    profileInformation: 'Informations du Profil',
    currentPassword: 'Mot de Passe Actuel',
    newPassword: 'Nouveau Mot de Passe',
    confirmPassword: 'Confirmer le Mot de Passe',
    uploadPhoto: 'Télécharger Photo',
    changePhoto: 'Changer Photo',
    remove: 'Supprimer',
    emailAddress: 'Adresse Email',
    phoneNumber: 'Numéro de Téléphone',
    professionalBio: 'Bio Professionnelle',
    readOnly: 'Lecture Seule',
    professionalCode: 'Code Professionnel',
    fullName: 'Nom Complet',
    updateProfilePhoto: 'Mettre à jour photo et bio',
    updatePassword: 'Modifier votre mot de passe pour une sécurité renforcée',
    requestPasswordReset: 'Demander un lien de réinitialisation par email',
    passwordRequirements: 'Exigences du Mot de Passe',
    minimum6Characters: 'Minimum 6 caractères',
    mustMatchConfirmation: 'Doit correspondre à la confirmation',
    differentFromCurrent: 'Différent du mot de passe actuel',
    sendResetEmail: 'Envoyer Email de Réinitialisation',
    secureResetProcess: 'Processus de Réinitialisation Sécurisé',
    checkRegisteredEmail: 'Vérifiez votre adresse email enregistrée',
    clickSecureLink: 'Cliquez sur le lien sécurisé dans l\'email',
    setNewPassword: 'Définissez votre nouveau mot de passe sur la page sécurisée',
    forSecurityReasons: 'Pour des raisons de sécurité',
    registeredEmail: 'Email Enregistré',
    resetLinkSent: 'Le lien de réinitialisation sera envoyé à cette adresse email',
    
    // Notifications
    emailNotifications: 'Notifications par email',
    bookingConfirmation: 'Confirmation de réservation',
    bookingCancellation: 'Annulation de réservation',
    reminder24h: 'Rappel 24h avant',
    languageTheme: 'Langue et thème',
    interfaceLanguage: 'Langue d\'interface',
    interfaceTheme: 'Thème d\'interface',
    light: 'Clair',
    dark: 'Sombre',
    savePreferences: 'Sauvegarder les préférences',
    
    // Calendar
    day: 'Jour',
    week: 'Semaine',
    filters: 'Filtres',
    clearAll: 'Effacer tout',
    filterByRooms: 'Filtrer par salles',
    loadingCalendar: 'Chargement du calendrier...',
    
    // Billing
    billingInvoices: 'Facturation et Factures',
    overview: 'Aperçu',
    creditHistory: 'Historique des Crédits',
    invoices: 'Factures',
    currentBalance: 'Solde Actuel',
    totalPurchased: 'Total Acheté',
    totalUsed: 'Total Utilisé',
    totalInvoices: 'Total Factures',
    downloadAllZip: 'Télécharger Tout (ZIP)',
    quickActions: 'Actions Rapides',
    downloadInvoicesManage: 'Téléchargez vos factures et gérez vos informations de facturation',
    viewIndividualInvoices: 'Voir les Factures Individuelles',
    viewCreditHistory: 'Voir l\'Historique des Crédits',
    completeLedger: 'Ledger complet de toutes les transactions de crédit, achats et ajustements',
    invoicesPdfDownloads: 'Factures et Téléchargements PDF',
    downloadIndividualInvoices: 'Téléchargez des factures individuelles ou toutes les factures sous forme de fichier ZIP',
    noInvoicesAvailable: 'Aucune facture disponible',
    noCreditHistory: 'Aucun historique de crédit disponible',
    
    // Common
    loading: 'Chargement...',
    save: 'Sauvegarder',
    cancel: 'Annuler',
    edit: 'Modifier',
    delete: 'Supprimer',
    view: 'Voir',
    back: 'Retour',
    logout: 'Déconnexion',
    professionalPortal: 'Portail Professionnel'
  },
  en: {
    // Dashboard
    dashboard: 'Dashboard',
    calendar: 'Calendar',
    billing: 'Billing',
    profile: 'Profile',
    notifications: 'Notifications',
    bookRoom: 'Book a Room',
    bookRoomNow: 'Book Room Now',
    viewSchedule: 'View Schedule',
    viewAll: 'View All',
    welcomeBack: 'Welcome back',
    manageReservations: 'Manage your room reservations and access all professional services',
    
    // Credits and Stats
    availableCredits: 'Available Credits',
    thisMonth: 'This Month',
    today: 'Today',
    status: 'Status',
    upcomingBookings: 'Upcoming Bookings',
    noUpcomingBookings: 'No upcoming bookings',
    
    // Profile
    profileSettings: 'Profile Settings',
    changePassword: 'Change Password',
    resetPassword: 'Reset Password',
    updateProfile: 'Update Profile',
    profileInformation: 'Profile Information',
    
    // Notifications
    emailNotifications: 'Email Notifications',
    bookingConfirmation: 'Booking Confirmation',
    bookingCancellation: 'Booking Cancellation',
    reminder24h: '24h Reminder',
    languageTheme: 'Language & Theme',
    interfaceLanguage: 'Interface Language',
    interfaceTheme: 'Interface Theme',
    light: 'Light',
    dark: 'Dark',
    savePreferences: 'Save Preferences',
    
    // Calendar
    day: 'Day',
    week: 'Week',
    filters: 'Filters',
    clearAll: 'Clear All',
    filterByRooms: 'Filter by Rooms',
    loadingCalendar: 'Loading calendar...',
    
    // Billing
    billingInvoices: 'Billing & Invoices',
    overview: 'Overview',
    creditHistory: 'Credit History',
    invoices: 'Invoices',
    currentBalance: 'Current Balance',
    totalPurchased: 'Total Purchased',
    totalUsed: 'Total Used',
    totalInvoices: 'Total Invoices',
    downloadAllZip: 'Download All (ZIP)',
    quickActions: 'Quick Actions',
    downloadInvoicesManage: 'Download invoices and manage your billing information',
    viewIndividualInvoices: 'View Individual Invoices',
    viewCreditHistory: 'View Credit History',
    completeLedger: 'Complete ledger of all credit transactions, purchases, and adjustments',
    invoicesPdfDownloads: 'Invoices & PDF Downloads',
    downloadIndividualInvoices: 'Download individual invoices or all invoices as a ZIP file',
    noInvoicesAvailable: 'No invoices available',
    noCreditHistory: 'No credit history available',
    
    // Common
    loading: 'Loading...',
    save: 'Save',
    cancel: 'Cancel',
    edit: 'Edit',
    delete: 'Delete',
    view: 'View',
    back: 'Back',
    logout: 'Logout',
    professionalPortal: 'Professional Portal'
  }
}

export function useTranslation() {
  const [language, setLanguage] = useState('fr')
  const [theme, setTheme] = useState('light')

  useEffect(() => {
    // Load PERSONAL preferences (user-specific, not global)
    const loadPersonalPreferences = () => {
      try {
        // Get current user's ProCode from token or localStorage
        const currentUser = localStorage.getItem('pro_user') || 'default'
        const userKey = currentUser !== 'default' ? `_${currentUser}` : ''
        
        const savedLanguage = localStorage.getItem(`pro_language${userKey}`) || 'fr'
        const savedTheme = localStorage.getItem(`pro_theme${userKey}`) || 'light'
        
        console.log('Loading PERSONAL preferences for user:', currentUser)
        console.log('Personal theme:', savedTheme)
        console.log('Personal language:', savedLanguage)
        
        setLanguage(savedLanguage)
        setTheme(savedTheme)
        
        // Apply theme only for this user session (not globally)
        document.documentElement.setAttribute('data-theme', savedTheme)
        document.body.setAttribute('data-theme', savedTheme)
        
        return { savedTheme, savedLanguage }
      } catch (error) {
        console.error('Error loading personal preferences:', error)
        return { savedTheme: 'light', savedLanguage: 'fr' }
      }
    }
    
    loadPersonalPreferences()
  }, [])

  const t = (key) => {
    return translations[language]?.[key] || translations.fr[key] || key
  }

  const changeLanguage = (newLanguage) => {
    const currentUser = localStorage.getItem('pro_user') || 'default'
    const userKey = currentUser !== 'default' ? `_${currentUser}` : ''
    
    setLanguage(newLanguage)
    localStorage.setItem(`pro_language${userKey}`, newLanguage)
    document.documentElement.setAttribute('lang', newLanguage)
    
    console.log('Personal language changed for user:', currentUser, 'to:', newLanguage)
  }

  const changeTheme = (newTheme) => {
    const currentUser = localStorage.getItem('pro_user') || 'default'
    const userKey = currentUser !== 'default' ? `_${currentUser}` : ''
    
    setTheme(newTheme)
    localStorage.setItem(`pro_theme${userKey}`, newTheme)
    
    // Apply theme only for this user session
    document.documentElement.setAttribute('data-theme', newTheme)
    document.body.setAttribute('data-theme', newTheme)
    
    console.log('Personal theme changed for user:', currentUser, 'to:', newTheme)
  }

  return {
    t,
    language,
    theme,
    changeLanguage,
    changeTheme
  }
}
