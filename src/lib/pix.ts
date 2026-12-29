/**
 * Gerador real de payload Pix Estático EMVCo / BR-Code (padrão Banco Central do Brasil)
 * com normalização automática da chave (CPF, CNPJ, Celular +55, E-mail, EVP)
 * e cálculo CRC16-CCITT (0x1021) + renderização de QR Code.
 */
import QRCode from "qrcode";
import { validateCpf } from "./format";

function emvField(id: string, value: string): string {
  const len = value.length.toString().padStart(2, "0");
  return `${id}${len}${value}`;
}

function crc16CCITT(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

function normalizeAscii(text: string, maxLen: number): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^A-Za-z0-9 ]/g, "")
    .toUpperCase()
    .slice(0, maxLen)
    .trim();
}

/**
 * Formata a chave Pix conforme especificação BACEN:
 * - E-mail ou Chave Aleatória (UUID): mantém intacta (sem espaços extras)
 * - Telefone com +55 ou formato (11) 9xxxx-xxxx: converte para +55119xxxxxxxx
 * - CPF (11 dígitos) ou CNPJ (14 dígitos): remove pontos, traços e barras
 */
export function normalizePixKey(rawKey: string): string {
  const trimmed = rawKey.trim();
  if (!trimmed) return "";

  // E-mail
  if (trimmed.includes("@")) {
    return trimmed.toLowerCase();
  }

  // Chave aleatória (EVP UUID com 36 chars e hífens)
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(trimmed)) {
    return trimmed.toLowerCase();
  }

  // Já veio com +55 (telefone E.164)
  if (trimmed.startsWith("+")) {
    return "+" + trimmed.replace(/\D/g, "");
  }

  const digits = trimmed.replace(/\D/g, "");

  // Se digitou com parênteses ou espaço típico de telefone brasileiro (10 ou 11 dígitos)
  if ((trimmed.includes("(") || trimmed.includes(" ")) && (digits.length === 10 || digits.length === 11)) {
    return `+55${digits}`;
  }

  // Telefone já com 55 na frente (12 ou 13 dígitos)
  if (digits.startsWith("55") && (digits.length === 12 || digits.length === 13)) {
    return `+${digits}`;
  }

  // 11 dígitos: verifica se é CPF válido; se não for CPF e tiver formato de celular (DDD + 9xxxxxxxx), trata como telefone +55!
  if (digits.length === 11) {
    if (validateCpf(digits)) return digits;
    if (/^[1-9]{2}9\d{8}$/.test(digits)) return `+55${digits}`;
    return digits;
  }

  // CNPJ (14 dígitos)
  if (digits.length === 14) {
    return digits;
  }

  return trimmed;
}

export interface PixChargePayload {
  brCode: string;
  qrCodeDataUrl: string;
  txid: string;
  expiresAt: string;
}

export async function generatePixCharge(params: {
  amount: number;
  orderId: string;
  pixKey?: string;
  merchantName?: string;
  merchantCity?: string;
}): Promise<PixChargePayload> {
  const rawPixKey = params.pixKey || process.env.STORE_PIX_KEY || "pagamentos@cirandakids.com.br";
  const pixKey = normalizePixKey(rawPixKey);
  const merchantName =
    normalizeAscii(
      params.merchantName || process.env.STORE_MERCHANT_NAME || "CIRANDA KIDS",
      25
    ) || "LOJA ONLINE";
  const merchantCity =
    normalizeAscii(
      params.merchantCity || process.env.STORE_MERCHANT_CITY || "SAO PAULO",
      15
    ) || "SAO PAULO";
  const txid =
    params.orderId.replace(/[^A-Za-z0-9]/g, "").toUpperCase().slice(0, 25) || "PEDIDO001";

  // Padrão estrito BACEN para Pix Estático (compatível com 100% dos bancos BR)
  const merchantAccountInfo =
    emvField("00", "br.gov.bcb.pix") +
    emvField("01", pixKey);

  const additionalData = emvField("05", txid);

  const payloadWithoutCrc =
    emvField("00", "01") + // Payload Format Indicator
    emvField("26", merchantAccountInfo) + // Merchant Account Information (GUI + Chave)
    emvField("52", "0000") + // MCC 0000 (padrão universal Pix estático BACEN)
    emvField("53", "986") + // Moeda BRL
    emvField("54", params.amount.toFixed(2)) + // Valor exato do pedido
    emvField("58", "BR") + // País
    emvField("59", merchantName) + // Nome do recebedor
    emvField("60", merchantCity) + // Cidade
    emvField("62", additionalData) + // TXID identificador do pedido
    "6304"; // CRC16 placeholder

  const crc = crc16CCITT(payloadWithoutCrc);
  const brCode = `${payloadWithoutCrc}${crc}`;

  const qrCodeDataUrl = await QRCode.toDataURL(brCode, {
    width: 280,
    margin: 2,
    color: {
      dark: "#1A1A1A",
      light: "#FFFFFF",
    },
  });

  const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();

  return {
    brCode,
    qrCodeDataUrl,
    txid,
    expiresAt,
  };
}
