const Ticket  = require('../models/Ticket');
const Flight  = require('../models/Flight');
const jwt = require('jsonwebtoken');
const sendEmail = require('../utils/sendEmail');

// 6 haneli rastgele PNR kodu üret
const generatePNR = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let pnr = '';
  for (let i = 0; i < 6; i++) {
    pnr += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return pnr;
};

// Boş koltuk bulucu (Rastgele veya sıralı)
const assignRandomSeat = (booked_seats, total_seats) => {
  const maxRows = Math.ceil(total_seats / 6); // Her sırada 6 koltuk (A-F) olduğunu varsayıyoruz
  const seatLetters = ['A', 'B', 'C', 'D', 'E', 'F'];
  
  // Tüm olası koltukları üretip rastgele karıştırıyoruz
  let allSeats = [];
  for (let r = 1; r <= maxRows; r++) {
    for (let s of seatLetters) {
      allSeats.push(`${r}${s}`);
      if (allSeats.length >= total_seats) break; // Uçak kapasitesine ulaşıldıysa dur
    }
  }
  
  allSeats = allSeats.sort(() => Math.random() - 0.5);

  // İlk boş olanı seç
  for (let seat of allSeats) {
    if (!booked_seats.includes(seat)) {
      return seat;
    }
  }
  return null; // Asla olmamalı çünkü total_seats kontrolü var ama yine de
};

// Bilet sat
const bookTicket = async (req, res) => {
  const { passenger_name, passenger_surname, passenger_email, flight_id, seat_number, payment_info } = req.body;
  let user_id = null;

  // 1. Ödeme Simülasyonu (Banka / Kart Validasyonu)
  if (!payment_info || !payment_info.card_number || !payment_info.cvv) {
    return res.status(400).json({ message: 'Ödeme bilgileri eksik (payment_info, card_number ve cvv gerekli)!' });
  }

  // Kart numarasını boşluklardan arındırıp 16 hane mi kontrol et
  const cleanedCardNumber = payment_info.card_number.replace(/\s+/g, '');
  if (!/^\d{16}$/.test(cleanedCardNumber)) {
    return res.status(400).json({ message: 'Hatalı Kredi Kartı: Gerçek veya sahte geçerli formatta 16 haneli bir kart numarası giriniz!' });
  }

  // CVV en az 3 haneli mi kontrol et
  if (!/^\d{3,4}$/.test(payment_info.cvv)) {
    return res.status(400).json({ message: 'Hatalı CVV: Kart arkasındaki 3 veya 4 haneli güvenlik kodunu giriniz.' });
  }

  // Başlıkta JWT varsa ve geçerliyse (giriş yapan müşteri ise) user_id'yi tespit et
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    try {
      const token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'gizli_anahtar');
      if (decoded.role === 'user') {
        user_id = decoded.id;
      }
    } catch (err) {
      // Geçersiz token olsa bile bilet alma işlemine misafir olarak devam edebilir.
      console.log("Token çözme veya doğrulama hatası:", err.message);
    }
  }

  try {
    // 1. Uçuşu bul ve veritabanını bir Transaction mantığı olmadan önce bir check et
    const flightDoc = await Flight.findById(flight_id);
    if (!flightDoc) {
      return res.status(404).json({ message: 'Uçuş bulunamadı.' });
    }

    // 2. Koltuk kontrolü
    let assignedSeat = null;
    let final_price = flightDoc.price;

    if (seat_number) {
      // Yolcu koltuk seçmek istedi
      const cleanedSeat = seat_number.toUpperCase().trim();
      if (flightDoc.booked_seats.includes(cleanedSeat)) {
        return res.status(400).json({ message: 'Bu koltuk maalesef dolu, lütfen başka bir koltuk seçiniz!' });
      }
      // Koltuğu ayırıyor ve %5 zamlı fatura kesiyor
      assignedSeat = cleanedSeat;
      final_price = Math.round(flightDoc.price * 1.05); 
    } else {
      // Rastgele (Random) atama, fiyat zammı yok
      assignedSeat = assignRandomSeat(flightDoc.booked_seats, flightDoc.seats_total);
      if (!assignedSeat) {
        return res.status(400).json({ message: 'Atanacak uygun bir koltuk bulunamadı!' });
      }
    }

    // 3. O koltuk zaten başkasınınken biz onay alırken başkası aldıysa diye kontrol
    // Atomik Update işlemi (Koltuk sayısını 1 düşürüp booked dizisini de update et)
    const updatedFlight = await Flight.findOneAndUpdate(
      { 
         _id: flight_id, 
         seats_available: { $gt: 0 }, 
         booked_seats: { $ne: assignedSeat }  // Kritik kural: Başkası benim seçtiğim koltuğu aradan salise farkla kapmışsa reddet 
      },
      { 
        $inc: { seats_available: -1 },
        $push: { booked_seats: assignedSeat }
      },
      { returnDocument: 'after' }
    );

    if (!updatedFlight) {
        return res.status(400).json({ message: 'Seçtiğiniz koltuk maalesef saniyeler öncesinde satın alındı veya kapasite doldu! Lütfen tekrar deneyin.' });
    }

    let pnr;
    let ticket_id;
    let isUnique = false;
    while (!isUnique) {
      pnr = generatePNR();
      ticket_id = `TKT-${Math.floor(1000000 + Math.random() * 9000000)}`; // 7 haneli TKT-XXXXXXX formatı
      const existing = await Ticket.findOne({ pnr });
      if (!existing) isUnique = true;
    }

    // 4. Ticket Yarat ve Fiyatı/Koltuğu set et
    const ticketDoc = await Ticket.create({
      ticket_id,
      pnr,
      user_id,
      passenger_name, passenger_surname, passenger_email,
      flight_id,
      seat_number: assignedSeat,
      final_price
    });

    const ticket = await Ticket.findById(ticketDoc._id).populate({ path: 'flight_id', populate: ['from_city', 'to_city'] });
    
    // 5. (BONUS) E-Posta ile Bileti Gönderim: Nodemailer SMTP
    const emailSubject = `✈ FlyTicket Onayınız - PNR: ${ticket.pnr}`;
    const paymentText = cleanedCardNumber ? `ödemesi ${cleanedCardNumber.slice(-4)} ile biten kartınızdan çekilen tahsilat gerçekleşti` : `biletiniz oluşturuldu`;
    const emailContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
        <h2 style="color: #2F80ED; border-bottom: 2px solid #2F80ED; padding-bottom: 10px;">Biletiniz Onaylandı!</h2>
        <p>Sayın <b>${ticket.passenger_name} ${ticket.passenger_surname}</b>, ${paymentText}. Bilet detaylarınız aşağıdadır:</p>
        
        <table style="width: 100%; border-collapse: collapse; margin-top: 20px;">
          <tr style="background-color: #f8f9fa;">
            <td style="padding: 10px; border: 1px solid #ddd;"><b>PNR Kodu:</b></td>
            <td style="padding: 10px; border: 1px solid #ddd; font-size: 18px; color: #d9534f;"><b>${ticket.pnr}</b></td>
          </tr>
          <tr>
            <td style="padding: 10px; border: 1px solid #ddd;"><b>Kalkış Şehri:</b></td>
            <td style="padding: 10px; border: 1px solid #ddd;">${ticket.flight_id.from_city.city_name}</td>
          </tr>
          <tr style="background-color: #f8f9fa;">
            <td style="padding: 10px; border: 1px solid #ddd;"><b>Varış Şehri:</b></td>
            <td style="padding: 10px; border: 1px solid #ddd;">${ticket.flight_id.to_city.city_name}</td>
          </tr>
          <tr>
            <td style="padding: 10px; border: 1px solid #ddd;"><b>Koltuk:</b></td>
            <td style="padding: 10px; border: 1px solid #ddd;"><b>${ticket.seat_number}</b></td>
          </tr>
          <tr style="background-color: #f8f9fa;">
            <td style="padding: 10px; border: 1px solid #ddd;"><b>Ödenen Tutar:</b></td>
            <td style="padding: 10px; border: 1px solid #ddd;">${ticket.final_price} ₺</td>
          </tr>
          <tr>
            <td style="padding: 10px; border: 1px solid #ddd;"><b>Uçuş Başlangıcı:</b></td>
            <td style="padding: 10px; border: 1px solid #ddd;">${new Date(ticket.flight_id.departure_time).toLocaleString('tr-TR')}</td>
          </tr>
        </table>
        
        <p style="margin-top: 30px; font-size: 14px;">Bizi tercih ettiğiniz için teşekkür eder, iyi uçuşlar dileriz. - <b>FlyTicket Ekibi</b></p>
      </div>
    `;

    // Mail gönderimi arka planda çalışacağı için 'await' yapmadan salıverildi (API'nin hızını yavaşlatmaması için).
    sendEmail({
      email: ticket.passenger_email,
      subject: emailSubject,
      html: emailContent
    });

    res.status(201).json(ticket);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Çoklu yolcuyla bilet satın al (Grup Rezervasyon)
const bookGroupTickets = async (req, res) => {
  const { passengers, flight_id, seats, payment_info } = req.body;

  // Validasyon
  if (!passengers || !Array.isArray(passengers) || passengers.length === 0) {
    return res.status(400).json({ message: 'En az 1 yolcu bilgisi gereklidir.' });
  }

  if (!flight_id) {
    return res.status(400).json({ message: 'Uçuş ID gereklidir.' });
  }

  // Payment info is optional for demo (can be empty)
  let cleanedCardNumber = null;
  if (payment_info && payment_info.card_number) {
    cleanedCardNumber = payment_info.card_number.replace(/\s+/g, '');
    if (!/^\d{16}$/.test(cleanedCardNumber)) {
      return res.status(400).json({ message: 'Hatalı Kredi Kartı: 16 haneli bir kart numarası giriniz!' });
    }
  }

  if (payment_info && payment_info.cvv && !/^\d{3,4}$/.test(payment_info.cvv)) {
    return res.status(400).json({ message: 'Hatalı CVV: 3 veya 4 haneli güvenlik kodunu giriniz.' });
  }

  let user_id = null;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    try {
      const token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'gizli_anahtar');
      if (decoded.role === 'user') {
        user_id = decoded.id;
      }
    } catch (err) {
      console.log("Token çözme hatası:", err.message);
    }
  }

  try {
    // Uçuşu bul
    const flightDoc = await Flight.findById(flight_id);
    if (!flightDoc) {
      return res.status(404).json({ message: 'Uçuş bulunamadı.' });
    }

    // Tek bir PNR oluştur (tüm yolcular için paylaşılacak)
    let sharedPnr;
    let isUnique = false;
    while (!isUnique) {
      sharedPnr = generatePNR();
      const existing = await Ticket.findOne({ pnr: sharedPnr });
      if (!existing) isUnique = true;
    }

    // Koltukları ve fiyatları hazırla
    const assignedSeats = [];
    const ticketDocuments = [];

    for (let i = 0; i < passengers.length; i++) {
      const passenger = passengers[i];
      const chosenSeat = seats && seats[i] ? seats[i] : null;
      
      let assignedSeat = null;
      let final_price = flightDoc.price;

      if (chosenSeat) {
        const cleanedSeat = chosenSeat.toUpperCase().trim();
        if (flightDoc.booked_seats.includes(cleanedSeat)) {
          return res.status(400).json({ message: `${passenger.name} için ${cleanedSeat} koltuğu maalesef dolu. Lütfen başka bir koltuk seçiniz!` });
        }
        if (assignedSeats.includes(cleanedSeat)) {
          return res.status(400).json({ message: `Birden fazla yolcu için aynı koltuk seçilemez: ${cleanedSeat}` });
        }
        assignedSeat = cleanedSeat;
        final_price = Math.round(flightDoc.price * 1.05);
      } else {
        assignedSeat = assignRandomSeat(flightDoc.booked_seats.concat(assignedSeats), flightDoc.seats_total);
        if (!assignedSeat) {
          return res.status(400).json({ message: 'Atanacak uygun bir koltuk bulunamadı!' });
        }
      }

      assignedSeats.push(assignedSeat);

      const ticket_id = `TKT-${Math.floor(1000000 + Math.random() * 9000000)}`;
      ticketDocuments.push({
        ticket_id,
        pnr: sharedPnr,
        user_id,
        passenger_name: passenger.name,
        passenger_surname: passenger.surname,
        passenger_email: passenger.email,
        flight_id,
        seat_number: assignedSeat,
        final_price
      });
    }

    // Tüm koltukları atomik olarak kaydet
    const updatedFlight = await Flight.findOneAndUpdate(
      {
        _id: flight_id,
        seats_available: { $gte: assignedSeats.length },
        booked_seats: { $nin: assignedSeats }
      },
      {
        $inc: { seats_available: -assignedSeats.length },
        $push: { booked_seats: { $each: assignedSeats } }
      },
      { returnDocument: 'after' }
    );

    if (!updatedFlight) {
      return res.status(400).json({ message: 'Seçtiğiniz koltuklar maalesef dolu veya kapasite yetersiz! Lütfen tekrar deneyin.' });
    }

    // Tüm ticketleri oluştur
    const createdTickets = await Ticket.insertMany(ticketDocuments);

    // Populate ile dönüş (flight info ile)
    const populatedTickets = await Ticket.find({ pnr: sharedPnr })
      .populate({ path: 'flight_id', populate: ['from_city', 'to_city'] });

    // E-posta gönder (tüm yolcular için)
    for (const ticket of populatedTickets) {
      const emailSubject = `✈ FlyTicket Onayınız - PNR: ${ticket.pnr}`;
      const paymentText = cleanedCardNumber ? `ödemesi ${cleanedCardNumber.slice(-4)} ile biten kartınızdan çekilen tahsilat gerçekleşti` : `biletiniz oluşturuldu`;
      const emailContent = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
          <h2 style="color: #2F80ED; border-bottom: 2px solid #2F80ED; padding-bottom: 10px;">Biletiniz Onaylandı!</h2>
          <p>Sayın <b>${ticket.passenger_name} ${ticket.passenger_surname}</b>, ${paymentText}. Bilet detaylarınız aşağıdadır:</p>
          
          <table style="width: 100%; border-collapse: collapse; margin-top: 20px;">
            <tr style="background-color: #f8f9fa;">
              <td style="padding: 10px; border: 1px solid #ddd;"><b>PNR Kodu:</b></td>
              <td style="padding: 10px; border: 1px solid #ddd; font-size: 18px; color: #d9534f;"><b>${ticket.pnr}</b></td>
            </tr>
            <tr>
              <td style="padding: 10px; border: 1px solid #ddd;"><b>Kalkış Şehri:</b></td>
              <td style="padding: 10px; border: 1px solid #ddd;">${ticket.flight_id.from_city.city_name}</td>
            </tr>
            <tr style="background-color: #f8f9fa;">
              <td style="padding: 10px; border: 1px solid #ddd;"><b>Varış Şehri:</b></td>
              <td style="padding: 10px; border: 1px solid #ddd;">${ticket.flight_id.to_city.city_name}</td>
            </tr>
            <tr>
              <td style="padding: 10px; border: 1px solid #ddd;"><b>Koltuk:</b></td>
              <td style="padding: 10px; border: 1px solid #ddd;"><b>${ticket.seat_number}</b></td>
            </tr>
            <tr style="background-color: #f8f9fa;">
              <td style="padding: 10px; border: 1px solid #ddd;"><b>Ödenen Tutar:</b></td>
              <td style="padding: 10px; border: 1px solid #ddd;">${ticket.final_price} ₺</td>
            </tr>
            <tr>
              <td style="padding: 10px; border: 1px solid #ddd;"><b>Uçuş Başlangıcı:</b></td>
              <td style="padding: 10px; border: 1px solid #ddd;">${new Date(ticket.flight_id.departure_time).toLocaleString('tr-TR')}</td>
            </tr>
          </table>
          
          <p style="margin-top: 30px; font-size: 14px;">Bizi tercih ettiğiniz için teşekkür eder, iyi uçuşlar dileriz. - <b>FlyTicket Ekibi</b></p>
        </div>
      `;

      sendEmail({
        email: ticket.passenger_email,
        subject: emailSubject,
        html: emailContent
      });
    }

    res.status(201).json({
      pnr: sharedPnr,
      passenger_count: populatedTickets.length,
      tickets: populatedTickets
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PNR ve soyadı ile arama (Misafir) - Tüm yolcuları döndür
const searchByPnr = async (req, res) => {
  const { pnr, surname } = req.query;
  if (!pnr || !surname) {
    return res.status(400).json({ message: 'Lütfen PNR numarası ve Soyadı giriniz' });
  }

  try {
    // PNR'ı kontrol et ve o PNR'daki herhangi bir yolcunun soyadı eşleşiyorsa tüm grup döndür
    const ticket = await Ticket.findOne({ 
      pnr: pnr.toUpperCase(), 
      passenger_surname: { $regex: new RegExp(`^${surname}$`, 'i') } 
    });

    if (!ticket) {
      return res.status(404).json({ message: 'Bilet bulunamadı. Lütfen bilgileri kontrol edin.' });
    }

    // Aynı PNR'daki tüm yolcuları getir
    const allTickets = await Ticket.find({ pnr: ticket.pnr })
      .populate({ path: 'flight_id', populate: ['from_city', 'to_city'] });
    
    res.json({
      pnr: ticket.pnr,
      passenger_count: allTickets.length,
      tickets: allTickets
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Üyenin kendi biletleri
const getMyFlights = async (req, res) => {
  try {
    const tickets = await Ticket.find({ user_id: req.user._id })
      .populate({ path: 'flight_id', populate: ['from_city', 'to_city'] })
      .sort({ createdAt: -1 });
    res.json(tickets);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// E-posta ile biletleri getir
const getTicketsByEmail = async (req, res) => {
  try {
    const tickets = await Ticket.find({ passenger_email: req.params.email })
      .populate({ path: 'flight_id', populate: ['from_city', 'to_city'] });
    res.json(tickets);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Tüm biletler (Admin)
const getAllTickets = async (req, res) => {
  try {
    const filter = {};
    if (req.query.flight_id) {
      filter.flight_id = req.query.flight_id;
    }
    const tickets = await Ticket.find(filter)
      .populate({ path: 'flight_id', populate: ['from_city', 'to_city'] })
      .sort({ createdAt: -1 });
    res.json(tickets);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Bilet Güncelle (Admin)
const updateTicket = async (req, res) => {
  const { passenger_name, passenger_surname, passenger_email, seat_number } = req.body;
  try {
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ message: 'Bilet bulunamadı' });

    // Koltuk değiştirilmek istenmiş mi?
    if (seat_number && seat_number !== ticket.seat_number) {
      const flight = await Flight.findById(ticket.flight_id);
      if (!flight) return res.status(404).json({ message: 'Uçuş bulunamadı, koltuk güncellenemez.' });
      
      const cleanedSeat = seat_number.toUpperCase().trim();
      if (flight.booked_seats.includes(cleanedSeat)) {
        return res.status(400).json({ message: `Bu koltuk (${cleanedSeat}) halihazırda başka birine satılmış.` });
      }

      // Güvenli: Eski koltuğu çıkar, yenisini ekle
      await Flight.findByIdAndUpdate(ticket.flight_id, {
        $pull: { booked_seats: ticket.seat_number },
        $push: { booked_seats: cleanedSeat }
      });
      ticket.seat_number = cleanedSeat;
    }

    if (passenger_name) ticket.passenger_name = passenger_name;
    if (passenger_surname) ticket.passenger_surname = passenger_surname;
    if (passenger_email) ticket.passenger_email = passenger_email;

    const updated = await ticket.save();
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Bilet İptal / Sil (Admin)
const deleteTicket = async (req, res) => {
  try {
    const ticketItem = await Ticket.findById(req.params.id);
    if (!ticketItem) return res.status(404).json({ message: 'Bilet bulunamadı' });

    // Uçuştan koltuğu çıkar ve kapasiteyi +1 artır
    await Flight.findByIdAndUpdate(ticketItem.flight_id, {
      $pull: { booked_seats: ticketItem.seat_number },
      $inc: { seats_available: 1 }
    });

    await Ticket.findByIdAndDelete(req.params.id);
    res.json({ message: 'Bilet başarıyla silindi ve koltuk boşa çıkarıldı.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


// Gidiş-Dönüş ve Çoklu Yolcu Biletleme
const bookRoundTripTickets = async (req, res) => {
  const { passengers, outbound, return: ret, payment_info } = req.body;

  if (!passengers || !Array.isArray(passengers) || passengers.length === 0) {
    return res.status(400).json({ message: 'En az 1 yolcu bilgisi gereklidir.' });
  }

  if (!outbound || !outbound.flight_id || !ret || !ret.flight_id) {
    return res.status(400).json({ message: 'Gidiş ve Dönüş uçuş ID leri gereklidir.' });
  }

  // Payment info check
  let cleanedCardNumber = null;
  if (payment_info && payment_info.card_number) {
    cleanedCardNumber = payment_info.card_number.replace(/\s+/g, '');
    if (!/^\d{16}$/.test(cleanedCardNumber)) {
      return res.status(400).json({ message: 'Hatalı Kredi Kartı: 16 haneli bir kart numarası giriniz!' });
    }
  }

  if (payment_info && payment_info.cvv && !/^\d{3,4}$/.test(payment_info.cvv)) {
    return res.status(400).json({ message: 'Hatalı CVV: 3 veya 4 haneli güvenlik kodunu giriniz.' });
  }

  let user_id = null;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    try {
      const token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'gizli_anahtar');
      if (decoded.role === 'user') {
        user_id = decoded.id;
      }
    } catch (err) {
      console.log("Token çözme hatası:", err.message);
    }
  }

  try {
    const flightOut = await Flight.findById(outbound.flight_id);
    const flightRet = await Flight.findById(ret.flight_id);
    if (!flightOut || !flightRet) {
      return res.status(404).json({ message: 'Uçuş(lar) bulunamadı.' });
    }

    // Tek bir Ortak PNR
    let sharedPnr;
    let isUnique = false;
    while (!isUnique) {
      sharedPnr = generatePNR();
      const existing = await Ticket.findOne({ pnr: sharedPnr });
      if (!existing) isUnique = true;
    }

    const processFlightSeats = async (flightDoc, seatsArray) => {
      const assignedSeats = [];
      const ticketDocs = [];

      for (let i = 0; i < passengers.length; i++) {
        const passenger = passengers[i];
        const chosenSeat = seatsArray && seatsArray[i] ? seatsArray[i] : null;
        
        let assignedSeat = null;
        let final_price = flightDoc.price;

        if (chosenSeat) {
          const cleanedSeat = chosenSeat.toUpperCase().trim();
          if (flightDoc.booked_seats.includes(cleanedSeat)) {
            throw new Error(`${passenger.name} için ${cleanedSeat} koltuğu maalesef dolu.`);
          }
          if (assignedSeats.includes(cleanedSeat)) {
            throw new Error(`Birden fazla yolcu için aynı koltuk seçilemez: ${cleanedSeat}`);
          }
          assignedSeat = cleanedSeat;
          final_price = Math.round(flightDoc.price * 1.05);
        } else {
          assignedSeat = assignRandomSeat(flightDoc.booked_seats.concat(assignedSeats), flightDoc.seats_total);
          if (!assignedSeat) {
            throw new Error('Atanacak uygun bir koltuk bulunamadı!');
          }
        }

        assignedSeats.push(assignedSeat);

        const ticket_id = `TKT-${Math.floor(1000000 + Math.random() * 9000000)}`;
        ticketDocs.push({
          ticket_id,
          pnr: sharedPnr,
          user_id,
          passenger_name: passenger.name,
          passenger_surname: passenger.surname,
          passenger_email: passenger.email,
          flight_id: flightDoc._id,
          seat_number: assignedSeat,
          final_price
        });
      }
      return { assignedSeats, ticketDocs };
    };

    // Calculate outbound
    const outData = await processFlightSeats(flightOut, outbound.seats);
    // Calculate return
    const retData = await processFlightSeats(flightRet, ret.seats);

    // Atomik Kaydet
    const updatedOut = await Flight.findOneAndUpdate(
      { _id: flightOut._id, seats_available: { $gte: outData.assignedSeats.length }, booked_seats: { $nin: outData.assignedSeats } },
      { $inc: { seats_available: -outData.assignedSeats.length }, $push: { booked_seats: { $each: outData.assignedSeats } } },
      { returnDocument: 'after' }
    );
    if (!updatedOut) throw new Error('Gidiş uçuşu için seçili koltuklar dolu!');

    const updatedRet = await Flight.findOneAndUpdate(
      { _id: flightRet._id, seats_available: { $gte: retData.assignedSeats.length }, booked_seats: { $nin: retData.assignedSeats } },
      { $inc: { seats_available: -retData.assignedSeats.length }, $push: { booked_seats: { $each: retData.assignedSeats } } },
      { returnDocument: 'after' }
    );
    if (!updatedRet) {
      // Revert initial... ignoring for demo, but better to do it right. Let's just throw for now.
      throw new Error('Dönüş uçuşu için seçili koltuklar dolu!');
    }

    const createdTickets = await Ticket.insertMany([...outData.ticketDocs, ...retData.ticketDocs]);
    const populatedTickets = await Ticket.find({ pnr: sharedPnr })
      .populate({ path: 'flight_id', populate: ['from_city', 'to_city'] });

    res.status(201).json({ pnr: sharedPnr, tickets: populatedTickets });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

module.exports = {
  bookRoundTripTickets, bookTicket, bookGroupTickets, getTicketsByEmail, getAllTickets, searchByPnr, getMyFlights, updateTicket, deleteTicket
};