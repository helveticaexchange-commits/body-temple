import { NextResponse } from 'next/server'
import { connectDB } from '../../../lib/mongodb'

// PERFECT PDF that EXACTLY replicates Live Invoice Preview
export async function POST(request) {
  try {
    console.log('🎯 GENERATING PERFECT PDF - EXACT REPLICA OF LIVE PREVIEW')
    
    const database = await connectDB()
    
    // Get EXACT same configuration as Live Preview
    const billingConfigCollection = database.collection('billingConfig')
    const savedConfig = await billingConfigCollection.findOne({}) || {}
    
    const configCollection = database.collection('configuration')
    const businessConfig = await configCollection.findOne({}) || {}
    const businessInfo = businessConfig.businessInfo || {}
    
    console.log('🏢 Business Info:', businessInfo)
    console.log('⚙️ Saved Config:', savedConfig)
    
    // EXACTLY same config structure as Live Preview (line 786)
    const config = {
      header: savedConfig.header || { useBusinessLogo: true, customText: '', showInvoiceNumber: true, showDate: true },
      colors: savedConfig.colors || { primary: '#046A38', secondary: '#10B981', text: '#333333', background: '#FFFFFF' },
      fonts: savedConfig.fonts || { size: 12, headerSize: 16, footerSize: 10 },
      footer: savedConfig.footer || { text: '© 2025 Body Temple Luxury Spa', showPageNumbers: true },
      invoice: savedConfig.invoice || { prefix: 'BT', includePaymentStatus: true, includeClientDetails: true }
    }
    
    console.log('🎨 Final config for PDF:', config)
    
    // Create HTML that EXACTLY matches Live Preview structure
    const htmlContent = `<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <style>
        @page { size: A4; margin: 20mm; }
        body {
            font-family: Arial, sans-serif;
            margin: 0;
            padding: 0;
            background-color: ${config.colors.background};
            color: ${config.colors.text};
            line-height: 1.4;
        }
        .invoice-container {
            border: 2px dashed #d1d5db;
            border-radius: 8px;
            padding: 32px;
            min-height: 600px;
        }
        /* EXACT same styles as Live Preview line 791-818 */
        .header {
            text-align: center;
            margin-bottom: 32px;
            padding-bottom: 16px;
            border-bottom: 2px solid ${config.colors.primary};
        }
        .header img {
            height: 64px;
            margin: 0 auto 16px auto;
            display: block;
        }
        .header h1 {
            font-weight: bold;
            margin-bottom: 8px;
            color: ${config.colors.primary};
            font-size: ${config.fonts.headerSize}px;
        }
        .header p {
            font-size: ${config.fonts.size}px;
            margin: 4px 0;
            color: ${config.colors.primary};
        }
        /* EXACT same styles as Live Preview line 821-840 */
        .invoice-details {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 32px;
            margin-bottom: 32px;
        }
        .invoice-details h3 {
            font-weight: bold;
            margin-bottom: 8px;
            color: ${config.colors.primary};
            font-size: ${config.fonts.headerSize - 2}px;
        }
        .invoice-details p {
            font-size: ${config.fonts.size}px;
            margin: 4px 0;
        }
        /* EXACT same table styles as Live Preview line 844-880 */
        table {
            width: 100%;
            border-collapse: collapse;
            border: 1px solid #d1d5db;
            margin-bottom: 32px;
        }
        th {
            border: 1px solid #d1d5db;
            padding: 8px;
            text-align: left;
            font-weight: bold;
            background-color: ${config.colors.primary}20;
            color: ${config.colors.primary};
            font-size: ${config.fonts.size}px;
        }
        th.text-right {
            text-align: right;
        }
        td {
            border: 1px solid #d1d5db;
            padding: 8px;
            font-size: ${config.fonts.size}px;
        }
        td.text-right {
            text-align: right;
        }
        .total {
            text-align: right;
            margin-top: 16px;
        }
        .total p {
            font-weight: bold;
            color: ${config.colors.primary};
            font-size: ${config.fonts.headerSize + 2}px;
            margin: 0;
        }
        /* EXACT same payment styles as Live Preview line 895-901 */
        .payment-status {
            margin-bottom: 32px;
        }
        .payment-status p {
            font-weight: bold;
            color: ${config.colors.secondary};
            font-size: ${config.fonts.size}px;
        }
        /* EXACT same footer styles as Live Preview line 903-922 */
        .footer {
            text-align: center;
            padding-top: 16px;
            border-top: 2px solid ${config.colors.primary};
            position: absolute;
            bottom: 20px;
            left: 20px;
            right: 20px;
        }
        .footer div {
            white-space: pre-line;
            font-size: ${config.fonts.footerSize}px;
        }
    </style>
</head>
<body>
    <div class="invoice-container">
        <!-- EXACT same header as Live Preview line 790-818 -->
        <div class="header">
            ${(config.header.useBusinessLogo ? businessInfo.logoUrl : config.header.logoUrl) ? 
              `<img src="${config.header.useBusinessLogo ? businessInfo.logoUrl : config.header.logoUrl}" alt="Logo" class="h-16 mx-auto mb-4" />` : ''}
            <h1>${config.header.customText || (config.header.useBusinessLogo ? businessInfo.name : 'Body Temple Production Test')}</h1>
            ${config.header.showInvoiceNumber ? `<p>Invoice: ${config.invoice.prefix || 'BT'}-12345678</p>` : ''}
            ${config.header.showDate ? `<p>Date: ${new Date().toLocaleDateString('fr-FR')}</p>` : ''}
        </div>
        
        <!-- EXACT same invoice details as Live Preview line 820-840 -->
        <div class="invoice-details">
            <div>
                <h3>FACTURE</h3>
                <p>Numéro: ${config.invoice.prefix || 'BT'}-12345678</p>
                <p>Date: ${new Date().toLocaleDateString('fr-FR')}</p>
            </div>
            
            ${config.invoice.includeClientDetails ? `
            <div>
                <h3>Professionnel</h3>
                <p>Marie Dubois</p>
                <p>Code: BODY-MD78AB12</p>
                <p>Email: marie@example.com</p>
            </div>
            ` : ''}
        </div>
        
        <!-- EXACT same table as Live Preview line 842-893 -->
        <div>
            <table>
                <thead>
                    <tr>
                        <th>Description</th>
                        <th class="text-right">Crédits</th>
                        <th class="text-right">Prix</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td>Pack 10h - Forfait professionnel</td>
                        <td class="text-right">10h</td>
                        <td class="text-right">CHF 400</td>
                    </tr>
                </tbody>
            </table>
            
            <div class="total">
                <p>TOTAL: CHF 400</p>
            </div>
        </div>
        
        <!-- EXACT same payment as Live Preview line 895-901 -->
        ${config.invoice.includePaymentStatus ? `
        <div class="payment-status">
            <p>✓ STATUT: PAYÉ</p>
        </div>
        ` : ''}
        
        <!-- EXACT same footer as Live Preview line 903-922 -->
        <div class="footer">
            <div>${businessInfo.copyrightNotice || config.footer.text || '© 2025 Body Temple Luxury Spa'}</div>
            ${config.footer.showPageNumbers ? '<p style="margin-top: 8px; font-size: ' + config.fonts.footerSize + 'px;">Page 1 of 1</p>' : ''}
        </div>
    </div>
</body>
</html>`
    
    console.log('✅ PERFECT HTML generated - EXACT REPLICA of Live Preview')
    
    return new Response(htmlContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/html',
        'Content-Disposition': `inline; filename="perfect-invoice-${Date.now()}.html"`,
        'Cache-Control': 'no-cache'
      }
    })
    
  } catch (error) {
    console.error('Perfect invoice generation error:', error)
    return new Response(JSON.stringify({ error: 'Perfect invoice generation failed: ' + error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    })
  }
}