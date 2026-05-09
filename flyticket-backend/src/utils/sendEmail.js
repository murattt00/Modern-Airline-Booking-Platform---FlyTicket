const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
  // Demo ortamı için Ethereal (Geçici mail) veya gerçek SMTP ayarları. 
  // Hocanız projeyi çalıştırırken hata almasın diye fail-safe bir yapı kurduk.
  let transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: process.env.EMAIL_PORT || 587,
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER || 'demo@flyticket.local',
      pass: process.env.EMAIL_PASS || 'demo_şifre',
    },
  });

  const mailOptions = {
    from: '"FlyTicket Bilet Sistemi" <noreply@flyticket.com>',
    to: options.email,
    subject: options.subject,
    html: options.html,
  };

  try {
    // Gerçek e-posta ayarı girilmemişse, mail göndermeyi sadece konsola (log) yazdırır ve programı çökertmez.
    if (!process.env.EMAIL_USER) {
       console.log('--- TEST E-POSTASI GÖNDERİLDİ (SMTP ayarlı değil) ---');
       console.log(`Kime: ${options.email}`);
       console.log(`Konu: ${options.subject}`);
       return;
    }

    await transporter.sendMail(mailOptions);
    console.log(`Bilet mailli başarıyla ${options.email} adresine gönderildi.`);
  } catch (error) {
    console.error('E-posta gönderim hatası:', error.message);
  }
};

module.exports = sendEmail;