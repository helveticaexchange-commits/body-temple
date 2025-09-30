import { NextResponse } from 'next/server'

// Test endpoint to validate perfect PDF generation
export async function GET(request) {
  try {
    console.log('🧪 TEST: Validating PDF modifications are applied')
    
    // Simple test response to confirm endpoint works
    const testHTML = `<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>PDF Test</title>
    <style>
        body { 
            font-family: Arial, sans-serif; 
            margin: 20px; 
            background: white;
            color: #333;
        }
        .test-header {
            text-align: center;
            color: #046A38;
            font-size: 18px;
            font-weight: bold;
            border-bottom: 2px solid #046A38;
            padding-bottom: 10px;
            margin-bottom: 20px;
        }
        .test-content {
            max-width: 600px;
            margin: 0 auto;
        }
        .french-test {
            color: #10B981;
            font-weight: bold;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin: 20px 0;
        }
        th, td {
            border: 1px solid #ddd;
            padding: 8px;
            text-align: left;
        }
        th {
            background-color: #046A3820;
            color: #046A38;
            font-weight: bold;
        }
        .total {
            text-align: right;
            color: #046A38;
            font-size: 16px;
            font-weight: bold;
            margin-top: 10px;
        }
    </style>
</head>
<body>
    <div class="test-content">
        <div class="test-header">Body Temple Production Test</div>
        
        <p><strong>Invoice:</strong> BT-12345678</p>
        <p><strong>Date:</strong> ${new Date().toLocaleDateString('fr-FR')}</p>
        
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin: 20px 0;">
            <div>
                <h3 style="color: #046A38;">FACTURE</h3>
                <p>Numéro: BT-12345678</p>
                <p>Date: ${new Date().toLocaleDateString('fr-FR')}</p>
            </div>
            <div>
                <h3 style="color: #046A38;">Professionnel</h3>
                <p>Marie Dubois</p>
                <p>Code: BODY-MD78AB12</p>
                <p>Email: marie@example.com</p>
            </div>
        </div>
        
        <table>
            <thead>
                <tr>
                    <th>Description</th>
                    <th style="text-align: right;">Crédits</th>
                    <th style="text-align: right;">Prix</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td>Pack 10h - Forfait professionnel</td>
                    <td style="text-align: right;">10h</td>
                    <td style="text-align: right;">CHF 400</td>
                </tr>
            </tbody>
        </table>
        
        <div class="total">TOTAL: CHF 400</div>
        
        <div class="french-test">✓ STATUT: PAYÉ</div>
        
        <div style="text-align: center; border-top: 2px solid #046A38; padding-top: 15px; margin-top: 30px;">
            <small>© 2025 Body Temple Luxury Spa</small><br>
            <small>Page 1 of 1</small>
        </div>
    </div>
</body>
</html>`
    
    return new Response(testHTML, {
      status: 200,
      headers: {
        'Content-Type': 'text/html',
        'Cache-Control': 'no-cache'
      }
    })
    
  } catch (error) {
    console.error('Test PDF error:', error)
    return NextResponse.json(
      { error: 'Test failed: ' + error.message },
      { status: 500 }
    )
  }
}