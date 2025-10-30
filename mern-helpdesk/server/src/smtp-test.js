// smtp-test.js
import 'dotenv/config';
import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
    host: process.env.MAIL_HOST,
    port: Number(process.env.MAIL_PORT || 587),
    secure: String(process.env.MAIL_SECURE || 'false') === 'true',
    auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS
    },
});

try {
    await transporter.verify();
    console.log('✅ SMTP подключение есть');

    const info = await transporter.sendMail({
        from: process.env.MAIL_FROM,
        to: 'zhanserik200523@gmail.com',
        subject: 'Проверка SMTP',
        text: 'Если ты видишь это письмо — значит всё работает!',
    });

    console.log('✅ Письмо отправлено:', info.messageId);
} catch (e) {
    console.error('❌ Ошибка:', e.message);
}
