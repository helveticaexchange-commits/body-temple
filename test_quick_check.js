// Test rapide pour vérifier que les modules fonctionnent
import requests

async function testAdminAndBilling() {
  try {
    // Test de la page admin
    const adminResponse = await fetch('http://localhost:3000/admin')
    console.log('Admin page status:', adminResponse.status)
    
    // Test de la page de facturation pro
    const billingResponse = await fetch('http://localhost:3000/pro/billing')
    console.log('Billing page status:', billingResponse.status)
    
    // Test de l'endpoint de configuration
    const configResponse = await fetch('http://localhost:3000/api/admin/billing-config')
    console.log('Billing config API status:', configResponse.status)
    
    return true
  } catch (error) {
    console.error('Test error:', error)
    return false
  }
}

testAdminAndBilling()
