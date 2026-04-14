<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Réponse de RZAMA FC</title>
</head>
<body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f5f5f5;">
    <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
        
        <!-- Header -->
        <div style="background-color: #0a0a0a; padding: 30px 40px; text-align: center;">
            <h1 style="color: #e8003d; margin: 0; font-size: 32px; font-weight: bold; letter-spacing: 2px;">
                RZAMA FC
            </h1>
            <p style="color: #ffffff; margin: 10px 0 0 0; font-size: 16px;">
                Réponse à votre message
            </p>
        </div>

        <!-- Content -->
        <div style="padding: 40px;">
            <p style="color: #333333; font-size: 16px; margin: 0 0 20px 0;">
                Bonjour {{ $message->name }},
            </p>
            
            <p style="color: #666666; font-size: 14px; margin: 0 0 20px 0;">
                Merci de nous avoir contactés. Voici notre réponse à votre message :
            </p>

            <!-- Original Message -->
            <div style="background-color: #f8f9fa; border-left: 4px solid #e8003d; padding: 20px; margin: 0 0 30px 0; border-radius: 4px;">
                <p style="color: #666666; font-size: 12px; margin: 0 0 10px 0; font-weight: bold;">
                    VOTRE MESSAGE ORIGINAL :
                </p>
                <p style="color: #333333; font-size: 14px; margin: 0 0 10px 0;">
                    <strong>Sujet:</strong> {{ $message->subject }}
                </p>
                <p style="color: #333333; font-size: 14px; margin: 0 0 10px 0;">
                    <strong>Date:</strong> {{ $message->created_at->format('d/m/Y H:i') }}
                </p>
                <div style="color: #333333; font-size: 14px; margin: 0; white-space: pre-wrap;">
                    {{ $message->message }}
                </div>
            </div>

            <!-- Admin Reply -->
            <div style="background-color: #e8f5e8; border-left: 4px solid #28a745; padding: 20px; margin: 0 0 30px 0; border-radius: 4px;">
                <p style="color: #666666; font-size: 12px; margin: 0 0 10px 0; font-weight: bold;">
                    NOTRE RÉPONSE :
                </p>
                <p style="color: #333333; font-size: 14px; margin: 0 0 10px 0;">
                    <strong>Date:</strong> {{ $message->replied_at->format('d/m/Y H:i') }}
                </p>
                <div style="color: #333333; font-size: 14px; margin: 0; white-space: pre-wrap;">
                    {{ $message->admin_reply }}
                </div>
            </div>

            <p style="color: #666666; font-size: 14px; margin: 0;">
                N'hésitez pas à nous contacter si vous avez d'autres questions.
            </p>
        </div>

        <!-- Footer -->
        <div style="background-color: #0a0a0a; padding: 30px 40px; text-align: center;">
            <p style="color: #ffffff; margin: 0; font-size: 14px;">
                RZAMA FC | Stade El Massira, Agadir
            </p>
            <p style="color: #e8003d; margin: 10px 0 0 0; font-size: 12px;">
                www.rzama-fc.com
            </p>
        </div>
    </div>
</body>
</html>
