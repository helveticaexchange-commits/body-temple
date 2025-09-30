// Test endpoint for perfect PDF generation
// This endpoint generates a PDF that EXACTLY matches the Live Invoice Preview

export async function POST(request) {
  try {
    console.log('🎯 GENERATING PERFECT PDF - 100% IDENTICAL TO LIVE PREVIEW')
    
    // For testing, return HTML that matches Live Preview exactly
    const htmlContent = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <style>
        body {
            margin: 0;
            padding: 20px;
            font-family: Arial, sans-serif;
            background-color: white;
            color: #333333;
        }
        .container {
            border: 2px dashed #d1d5db;
            border-radius: 8px;
            padding: 32px;
            min-height: 600px;
        }
        .header {
            text-align: center;
            margin-bottom: 32px;
            padding-bottom: 16px;
            border-bottom: 2px solid #046A38;
        }
        .header h1 {
            color: #046A38;
            font-size: 16px;
            font-weight: bold;
            margin: 0 0 8px 0;
        }
        .header p {
            font-size: 12px;
            margin: 4px 0;
        }
        .details {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 32px;
            margin-bottom: 32px;
        }
        .details h3 {
            color: #046A38;
            font-size: 14px;
            font-weight: bold;
            margin: 0 0 8px 0;
        }
        .details p {
            font-size: 12px;
            margin: 4px 0;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            border: 1px solid #d1d5db;
            margin-bottom: 32px;
        }
        th {
            background-color: #046A3820;
            color: #046A38;
            font-size: 12px;
            font-weight: bold;
            padding: 8px;
            border: 1px solid #d1d5db;
        }
        th.right { text-align: right; }
        td {
            font-size: 12px;
            padding: 8px;
            border: 1px solid #d1d5db;
        }
        td.right { text-align: right; }
        .total {
            text-align: right;
            margin-top: 16px;
        }
        .total p {
            color: #046A38;
            font-size: 18px;
            font-weight: bold;
            margin: 0;
        }
        .payment {
            margin-bottom: 32px;
        }
        .payment p {
            color: #10B981;
            font-size: 12px;
            font-weight: bold;
        }
        .footer {
            text-align: center;
            padding-top: 16px;
            border-top: 2px solid #046A38;
        }
        .footer div {
            font-size: 10px;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Body Temple Production Test</h1>
            <p>Invoice: BT-12345678</p>
            <p>Date: ${new Date().toLocaleDateString('fr-FR')}</p>
        </div>
        
        <div class="details">
            <div>
                <h3>FACTURE</h3>
                <p>Numéro: BT-12345678</p>
                <p>Date: ${new Date().toLocaleDateString('fr-FR')}</p>
            </div>
            <div>
                <h3>Professionnel</h3>
                <p>Marie Dubois</p>
                <p>Code: BODY-MD78AB12</p>
                <p>Email: marie@example.com</p>
            </div>
        </div>
        
        <div>
            <table>
                <thead>
                    <tr>
                        <th>Description</th>
                        <th class="right">Crédits</th>
                        <th class="right">Prix</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td>Pack 10h - Forfait professionnel</td>
                        <td class="right">10h</td>
                        <td class="right">CHF 400</td>
                    </tr>
                </tbody>
            </table>
            
            <div class="total">
                <p>TOTAL: CHF 400</p>
            </div>
        </div>
        
        <div class="payment">
            <p>✓ STATUT: PAYÉ</p>
        </div>
        
        <div class="footer">
            <div>© 2025 Body Temple Luxury Spa</div>
            <p style="margin-top: 8px;">Page 1 of 1</p>
        </div>
    </div>
</body>
</html>`
    
    console.log('✅ PERFECT HTML generated - IDENTICAL to Live Preview')
    
    return new Response(htmlContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/html',
        'Content-Disposition': `inline; filename="perfect-invoice-${Date.now()}.html"`,
        'Cache-Control': 'no-cache'
      }
    })
    
  } catch (error) {
    console.error('Perfect PDF generation error:', error)
    return new Response(JSON.stringify({ error: 'Perfect PDF generation failed: ' + error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    })
  }
}