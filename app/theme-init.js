// Global theme initialization script
// This runs immediately when the page loads to apply saved theme

(function() {
  try {
    // Get saved theme immediately
    const savedTheme = localStorage.getItem('pro_theme') || 'light'
    const savedLanguage = localStorage.getItem('pro_language') || 'fr'
    
    console.log('🎨 Global theme init:', savedTheme)
    console.log('🌐 Global language init:', savedLanguage)
    
    // Apply theme to document immediately
    document.documentElement.setAttribute('data-theme', savedTheme)
    document.body.setAttribute('data-theme', savedTheme)
    
    // Add theme class to body for additional styling
    document.body.classList.add(`theme-${savedTheme}`)
    
    // Set language attribute
    document.documentElement.setAttribute('lang', savedLanguage)
    
    // Apply theme-specific styles immediately
    if (savedTheme === 'dark') {
      document.body.style.backgroundColor = '#1a1a1a'
      document.body.style.color = '#ffffff'
    } else {
      document.body.style.backgroundColor = '#ffffff'
      document.body.style.color = '#0a0a0a'
    }
    
    console.log('✅ Global theme applied:', savedTheme)
    
  } catch (error) {
    console.error('❌ Global theme init error:', error)
  }
})()

// Export for use in React components
window.applyTheme = function(theme) {
  localStorage.setItem('pro_theme', theme)
  document.documentElement.setAttribute('data-theme', theme)
  document.body.setAttribute('data-theme', theme)
  document.body.classList.remove('theme-light', 'theme-dark')
  document.body.classList.add(`theme-${theme}`)
  
  if (theme === 'dark') {
    document.body.style.backgroundColor = '#1a1a1a'
    document.body.style.color = '#ffffff'
  } else {
    document.body.style.backgroundColor = '#ffffff'
    document.body.style.color = '#0a0a0a'
  }
  
  console.log('✅ Theme applied globally:', theme)
}

window.applyLanguage = function(language) {
  localStorage.setItem('pro_language', language)
  document.documentElement.setAttribute('lang', language)
  console.log('✅ Language applied globally:', language)
}
