const express = require('express');
const app = express();
app.use(express.json());

// ============================================
// AYARLAR - Bunları kendinize göre değiştirin
// ============================================
const VERIFY_TOKEN = process.env.VERIFY_TOKEN || 'camekan2026';
const ACCESS_TOKEN = process.env.ACCESS_TOKEN || 'BURAYA_TOKEN_GIRIN';
const PORT = process.env.PORT || 3000;

// ============================================
// META WEBHOOK DOĞRULAMA (GET)
// ============================================
app.get('/webhook', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode === 'subscribe' && token === VERIFY_TOKEN) {
    console.log('✅ Webhook doğrulandı!');
    res.status(200).send(challenge);
  } else {
    console.log('❌ Doğrulama başarısız!');
    res.sendStatus(403);
  }
});

// ============================================
// GELEN MESAJLARI AL (POST)
// ============================================
app.post('/webhook', (req, res) => {
  const body = req.body;

  if (body.object === 'whatsapp_business_account') {
    body.entry?.forEach(entry => {
      entry.changes?.forEach(change => {
        const value = change.value;

        // Gelen mesajlar
        if (value.messages) {
          value.messages.forEach(message => {
            const from = message.from; // Gönderen numara
            const msgType = message.type;
            let msgText = '';

            if (msgType === 'text') {
              msgText = message.text.body;
            } else {
              msgText = `[${msgType} mesajı]`;
            }

            console.log('📨 YENİ MESAJ!');
            console.log(`   Kimden: +${from}`);
            console.log(`   Mesaj: ${msgText}`);
            console.log(`   Zaman: ${new Date().toLocaleString('tr-TR')}`);
            console.log('-------------------');
          });
        }

        // Mesaj durum güncellemeleri
        if (value.statuses) {
          value.statuses.forEach(status => {
            console.log(`📊 Mesaj Durumu: ${status.status} - Numara: +${status.recipient_id}`);
          });
        }
      });
    });

    res.sendStatus(200);
  } else {
    res.sendStatus(404);
  }
});

// ============================================
// SUNUCU BAŞLAT
// ============================================
app.listen(PORT, () => {
  console.log(`🚀 WhatsApp Webhook sunucusu çalışıyor: Port ${PORT}`);
  console.log(`📡 Webhook URL: https://YOUR_APP.onrender.com/webhook`);
});
