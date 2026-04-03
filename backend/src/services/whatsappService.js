const logger = require('../utils/logger');

let sendMessage = null;

if (process.env.WHATSAPP_API_URL && process.env.WHATSAPP_API_KEY) {
  sendMessage = async (telefone, mensagem) => {
    try {
      const url = process.env.WHATSAPP_API_URL;
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.WHATSAPP_API_KEY}`,
        },
        body: JSON.stringify({
          phone: telefone.replace(/\D/g, ''),
          message: mensagem,
        }),
      });
      if (!response.ok) throw new Error(`WhatsApp API: ${response.status}`);
      return true;
    } catch (err) {
      logger.error('WhatsApp:', err.message);
      return false;
    }
  };
} else {
  sendMessage = async (telefone, mensagem) => {
    logger.info(`[WhatsApp MOCK] Para ${telefone}: ${mensagem}`);
    return true;
  };
}

const notificarEncomenda = async (telefone, moradorNome, codigoRetirada) => {
  return sendMessage(
    telefone,
    `Olá ${moradorNome}! Você recebeu uma encomenda no condomínio. Código de retirada: ${codigoRetirada}. Retire na portaria.`
  );
};

const notificarReserva = async (telefone, moradorNome, tipoArea, data, status) => {
  const msg = status === 'aprovado'
    ? `Olá ${moradorNome}! Sua reserva da ${tipoArea} para ${data} foi aprovada.`
    : `Olá ${moradorNome}! Sua reserva da ${tipoArea} para ${data} foi ${status}.`;
  return sendMessage(telefone, msg);
};

const notificarAviso = async (telefone, titulo, preview) => {
  return sendMessage(
    telefone,
    `📢 Aviso do Condomínio: ${titulo}\n\n${preview}\n\nAcesse o app para ver o comunicado completo.`
  );
};

module.exports = {
  sendMessage,
  notificarEncomenda,
  notificarReserva,
  notificarAviso,
};
