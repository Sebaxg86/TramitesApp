import nodemailer from 'nodemailer';

// ========= ENVIAR LA INVITACIÓN =========
export async function enviarInvitacion(correo, enlace) {
  const { SMTP_HOST, SMTP_PORT = '587', SMTP_USER, SMTP_PASSWORD, SMTP_FROM } = process.env;

  if (!SMTP_HOST || !SMTP_FROM) return 'manual';

  const puerto = Number(SMTP_PORT);
  const transporte = nodemailer.createTransport({
    host: SMTP_HOST,
    port: puerto,
    secure: puerto === 465,
    requireTLS: puerto !== 465,
    auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASSWORD } : undefined,
    connectionTimeout: 5000,
    greetingTimeout: 5000,
    socketTimeout: 7000,
  });

  try {
    const respuesta = await transporte.sendMail({
      from: SMTP_FROM,
      to: correo,
      subject: 'Invitación de administrador · Trámites municipales',
      text: [
        'Te invitaron a administrar el directorio de trámites municipales.',
        'Abre este enlace para elegir tu contraseña:',
        enlace,
        'El enlace vence en 24 horas y se puede usar una sola vez.',
      ].join('\n\n'),
    });
    return respuesta.accepted.length ? 'correo' : 'error';
  } catch {
    return 'error';
  }
}
// ========================================
