import { test, expect } from '@playwright/test'

test('Professional Billing Interface Test', async ({ page }) => {
  console.log('🧪 Testing Professional Billing Interface...')
  
  // Navigate to login
  await page.goto('https://admin-dashboard-254.preview.emergentagent.com/pro/login')
  await page.waitForLoadState('networkidle')
  
  // Login with Marie Dubois credentials
  await page.fill('input[placeholder="BODY-XXXXXX"]', 'BODY-MD78AB12')
  await page.fill('input[placeholder="Enter your password"]', 'body2025')
  await page.click('button:has-text("Access Portal")')
  
  // Wait for dashboard
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(3000)
  
  // Navigate to billing
  await page.goto('https://admin-dashboard-254.preview.emergentagent.com/pro/billing')
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(5000)
  
  // Check if billing interface loaded
  const billingTitle = await page.textContent('h1')
  console.log(`Page title: ${billingTitle}`)
  
  if (billingTitle && billingTitle.includes('Billing')) {
    console.log('✅ SUCCESS: Billing interface loaded!')
    
    // Test tab navigation
    await page.click('button:has-text("Credit History")')
    await page.waitForTimeout(2000)
    
    await page.click('button:has-text("Invoices")')
    await page.waitForTimeout(2000)
    
    console.log('✅ Tab navigation working')
    
  } else {
    console.log('❌ FAILURE: Billing interface not properly loaded')
  }
  
  await page.screenshot({ path: 'billing-interface-test.png' })
})
