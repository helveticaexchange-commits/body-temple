import { useState, useEffect } from 'react'

const translations = {
  fr: {
    // Navigation
    dashboard: 'Tableau de bord',
    bookRoom: 'Réserver une nouvelle cabine', 
    calendar: 'Calendrier',
    billing: 'Facturation',
    notifications: 'Notifications',
    profile: 'Profil',
    
    // Billing
    billingInvoices: 'Crédits et factures',
    overview: 'Aperçu',
    creditHistory: 'Historique des crédits',
    invoices: 'Factures',
    invoiceId: 'N° de facture',
    amount: 'Montant',
    status: 'Statut',
    paid: 'Payée',
    unpaid: 'Impayée',
    downloadPdf: 'Télécharger le PDF',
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
    
    // Profile
    profileSettings: 'Gestion et paramètres',
    personalInfo: 'Informations personnelles',
    emailAndTime: 'Paramètres e-mail et horaire',
    changePassword: 'Changer le mot de passe',
    resetPassword: 'Réinitialiser le mot de passe',
    resetPasswordByEmail: 'Réinitialiser par Email',
    updateProfile: 'Mettre à Jour le Profil',
    profileInformation: 'Informations du Profil',
    currentPassword: 'Mot de passe actuel',
    newPassword: 'Nouveau mot de passe',
    confirmPassword: 'Confirmer le mot de passe',
    uploadPhoto: 'Télécharger Photo',
    changePhoto: 'Changer Photo',
    remove: 'Supprimer',
    emailAddress: 'Adresse Email',
    phoneNumber: 'Numéro de téléphone',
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
    registeredEmail: 'Email Enregistré',
    resetLinkSent: 'Le lien de réinitialisation sera envoyé à cette adresse email',
    profilePhoto: 'Photo de Profil',
    tellUsAboutExperience: 'Parlez-nous de votre expérience, spécialités et approche du bien-être...',
    characters: 'caractères',
    yourCodeCannotBeChanged: 'Votre code professionnel ne peut pas être modifié pour des raisons de sécurité',
    clickSendResetEmail: 'Cliquez sur "Envoyer Email de Réinitialisation" ci-dessous',
    checkYourRegisteredEmail: 'Vérifiez votre adresse email enregistrée',
    clickSecureLinkInEmail: 'Cliquez sur le lien sécurisé dans l\'email',
    setNewPasswordOnSecurePage: 'Définissez votre nouveau mot de passe sur la page sécurisée',
    forSecurityNoTokensDisplayed: 'Pour des raisons de sécurité, aucun token de réinitialisation n\'est affiché ici',
    resetLinkWillBeSent: 'Le lien de réinitialisation sera envoyé à cette adresse email',
    enterCurrentPassword: 'Entrez votre mot de passe actuel',
    enterNewPassword: 'Entrez votre nouveau mot de passe',
    confirmNewPassword: 'Confirmez votre nouveau mot de passe',
    
    // Tables
    date: 'Date',
    description: 'Description', 
    credits: 'Crédits',
    actions: 'Actions',
    
    // Dashboard
    welcomeBack: 'Bon retour',
    manageReservations: 'Gérez vos réservations de salles et accédez à tous les services professionnels',
    availableCredits: 'Crédits disponibles',
    thisMonth: 'Ce mois',
    today: 'Aujourd\'hui',
    upcomingBookings: 'Réservations à venir',
    noUpcomingBookings: 'Aucune réservation à venir',
    bookRoomNow: 'Réserver maintenant',
    viewSchedule: 'Voir le planning',
    viewAll: 'Voir tout',
    
    // Calendar
    day: 'Jour',
    week: 'Semaine', 
    filters: 'Filtres',
    clearAll: 'Effacer tout',
    filterByRooms: 'Filtrer par salles',
    loadingCalendar: 'Chargement du calendrier...',
    
    // Notifications
    emailNotifications: 'Notifications par email',
    bookingConfirmation: 'Confirmation de réservation',
    bookingCancellation: 'Annulation de réservation',
    reminder24h: 'Rappel 24h avant',
    languageTheme: 'Préférences Personnelles',
    interfaceLanguage: 'Langue d\'interface',
    interfaceTheme: 'Thème personnel',
    light: 'Clair',
    dark: 'Sombre',
    savePreferences: 'Sauvegarder les Préférences',
    
    // Common
    loading: 'Chargement...',
    save: 'Enregistrer',
    cancel: 'Annuler',
    edit: 'Modifier',
    delete: 'Supprimer',
    view: 'Voir',
    back: 'Retour',
    logout: 'Déconnexion',
    professionalPortal: 'Portail Professionnel',
    yes: 'Oui',
    no: 'Non'
  },
  en: {
    // Navigation
    dashboard: 'Dashboard',
    bookRoom: 'Book a New Room',
    calendar: 'Calendar',
    billing: 'Billing',
    notifications: 'Notifications',
    profile: 'Profile',
    
    // Billing
    billingInvoices: 'Credit and Invoice',
    overview: 'Overview',
    creditHistory: 'Credit History',
    invoices: 'Invoices',
    invoiceId: 'Invoice ID',
    amount: 'Amount',
    status: 'Status',
    paid: 'Paid',
    unpaid: 'Unpaid',
    downloadPdf: 'Download PDF',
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
    
    // Profile
    profileSettings: 'Manage and Setting',
    personalInfo: 'Personal Information',
    emailAndTime: 'Email and Time Setting',
    changePassword: 'Change Password',
    resetPassword: 'Reset Password',
    resetPasswordByEmail: 'Reset Password by Email',
    updateProfile: 'Update Profile',
    profileInformation: 'Profile Information',
    currentPassword: 'Current Password',
    newPassword: 'New Password',
    confirmPassword: 'Confirm Password',
    uploadPhoto: 'Upload Photo',
    changePhoto: 'Change Photo',
    remove: 'Remove',
    emailAddress: 'Email Address',
    phoneNumber: 'Phone Number',
    professionalBio: 'Professional Bio',
    readOnly: 'Read-only',
    professionalCode: 'Professional Code',
    fullName: 'Full Name',
    updateProfilePhoto: 'Update your profile photo and bio',
    updatePassword: 'Update your password for enhanced security',
    requestPasswordReset: 'Request a password reset link to be sent to your registered email',
    passwordRequirements: 'Password Requirements',
    minimum6Characters: 'Minimum 6 characters',
    mustMatchConfirmation: 'Must match confirmation',
    differentFromCurrent: 'Different from current password',
    sendResetEmail: 'Send Reset Email',
    secureResetProcess: 'Secure Reset Process',
    registeredEmail: 'Registered Email',
    resetLinkSent: 'The reset link will be sent to this email address',
    profilePhoto: 'Profile Photo',
    tellUsAboutExperience: 'Tell us about your experience, specialties, and approach to wellness...',
    characters: 'characters',
    yourCodeCannotBeChanged: 'Your Professional Code cannot be changed for security reasons',
    clickSendResetEmail: 'Click "Send Reset Email" below',
    checkYourRegisteredEmail: 'Check your registered email address',
    clickSecureLinkInEmail: 'Click the secure reset link in the email',
    setNewPasswordOnSecurePage: 'Set your new password on the secure page',
    forSecurityNoTokensDisplayed: 'For security, no reset tokens or codes are displayed here',
    resetLinkWillBeSent: 'The reset link will be sent to this email address',
    enterCurrentPassword: 'Enter your current password',
    enterNewPassword: 'Enter your new password',
    confirmNewPassword: 'Confirm your new password',
    
    // Tables
    date: 'Date',
    description: 'Description',
    credits: 'Credits',
    actions: 'Actions',
    
    // Dashboard
    welcomeBack: 'Welcome back',
    manageReservations: 'Manage your room reservations and access all professional services',
    availableCredits: 'Available Credits',
    thisMonth: 'This Month',
    today: 'Today',
    upcomingBookings: 'Upcoming Bookings',
    noUpcomingBookings: 'No upcoming bookings',
    bookRoomNow: 'Book Room Now',
    viewSchedule: 'View Schedule',
    viewAll: 'View All',
    
    // Calendar
    day: 'Day',
    week: 'Week',
    filters: 'Filters',
    clearAll: 'Clear All',
    filterByRooms: 'Filter by Rooms',
    loadingCalendar: 'Loading calendar...',
    
    // Notifications
    emailNotifications: 'Email Notifications',
    bookingConfirmation: 'Booking Confirmation',
    bookingCancellation: 'Booking Cancellation',
    reminder24h: '24h Reminder',
    languageTheme: 'Personal Preferences',
    interfaceLanguage: 'Interface Language',
    interfaceTheme: 'Personal Theme',
    light: 'Light',
    dark: 'Dark',
    savePreferences: 'Save Preferences',
    
    // Common
    loading: 'Loading...',
    save: 'Save',
    cancel: 'Cancel',
    edit: 'Edit',
    delete: 'Delete',
    view: 'View',
    back: 'Back',
    logout: 'Logout',
    professionalPortal: 'Professional Portal',
    yes: 'Yes',
    no: 'No'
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
