// Internationalization utilities for Body Temple Spa

export const defaultLocale = 'fr';
export const supportedLocales = ['fr', 'en'];

// Get locale from request or default
export function getLocale(request) {
  try {
    // Try to get from URL path
    if (request?.url) {
      const url = new URL(request.url);
      const pathSegments = url.pathname.split('/').filter(Boolean);
      if (pathSegments.length > 0 && supportedLocales.includes(pathSegments[0])) {
        return pathSegments[0];
      }
    }
    
    // Try to get from Accept-Language header
    if (request?.headers?.get) {
      const acceptLanguage = request.headers.get('Accept-Language');
      if (acceptLanguage) {
        const preferredLocale = acceptLanguage
          .split(',')
          .map(lang => lang.split(';')[0].trim())
          .find(lang => supportedLocales.includes(lang.substring(0, 2)));
        
        if (preferredLocale) {
          return preferredLocale.substring(0, 2);
        }
      }
    }
  } catch (e) {
    // Fallback to default
  }
  
  return defaultLocale;
}

// Translation dictionary
export const translations = {
  fr: {
    common: {
      book: 'Réserver',
      cancel: 'Annuler',
      confirm: 'Confirmer',
      save: 'Enregistrer',
      loading: 'Chargement...',
      error: 'Une erreur est survenue',
      success: 'Succès!',
      next: 'Suivant',
      back: 'Retour',
      home: 'Accueil',
      contact: 'Contact',
      about: 'À Propos',
      services: 'Soins',
    },
    nav: {
      treatments: 'Soins',
      rituals: 'Rituels Signature',
      memberships: 'Adhésions',
      giftCards: 'Cartes Cadeaux',
      professionals: 'Professionnels',
      booking: 'Réservation',
    },
    hero: {
      title: 'Temple du Corps',
      subtitle: 'Massage & Spa',
      tagline: 'Un sanctuaire de bien-être inspiré de la tradition persane',
      cta: 'Réserver un Soin',
    },
    booking: {
      title: 'Réservez Votre Soin',
      selectTreatment: 'Sélectionnez un Soin',
      selectDate: 'Sélectionnez une Date',
      selectTime: 'Sélectionnez une Heure',
      selectTherapist: 'Sélectionnez un Thérapeute',
      yourDetails: 'Vos Coordonnées',
      confirmation: 'Confirmation',
      noAvailability: 'Aucun créneau disponible pour cette date',
      bookingSuccess: 'Votre réservation a été confirmée!',
      bookByTreatment: 'Réserver par Soin',
      bookByTime: 'Réserver par Horaire',
    },
    treatments: {
      categories: {
        massage: 'Massages',
        facial: 'Soins du Visage',
        signature: 'Soins Signature',
        express: 'Soins Express',
      }
    }
  },
  en: {
    common: {
      book: 'Book Now',
      cancel: 'Cancel',
      confirm: 'Confirm',
      save: 'Save',
      loading: 'Loading...',
      error: 'An error occurred',
      success: 'Success!',
      next: 'Next',
      back: 'Back',
      home: 'Home',
      contact: 'Contact',
      about: 'About',
      services: 'Services',
    },
    nav: {
      treatments: 'Treatments',
      rituals: 'Signature Rituals',
      memberships: 'Memberships',
      giftCards: 'Gift Cards',
      professionals: 'Professionals',
      booking: 'Booking',
    },
    hero: {
      title: 'Body Temple',
      subtitle: 'Massage & Spa',
      tagline: 'A wellness sanctuary inspired by Persian tradition',
      cta: 'Book a Treatment',
    },
    booking: {
      title: 'Book Your Treatment',
      selectTreatment: 'Select Treatment',
      selectDate: 'Select Date', 
      selectTime: 'Select Time',
      selectTherapist: 'Select Therapist',
      yourDetails: 'Your Details',
      confirmation: 'Confirmation',
      noAvailability: 'No available slots for the selected date',
      bookingSuccess: 'Your booking has been confirmed!',
      bookByTreatment: 'Book by Treatment',
      bookByTime: 'Book by Time',
    },
    treatments: {
      categories: {
        massage: 'Massages',
        facial: 'Facials',
        signature: 'Signature Treatments',
        express: 'Express Treatments',
      }
    }
  }
};

// Get translations for a specific locale
export function getTranslations(locale = defaultLocale) {
  return translations[supportedLocales.includes(locale) ? locale : defaultLocale];
}