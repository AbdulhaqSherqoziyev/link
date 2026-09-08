/**
 * Vaqtincha o'chiriladigan imkoniyatlar.
 * Kod joyida qoladi — faqat o'chirib/yoqib turiladi.
 */

/** AI sahifa yasovchi. Hozir profilaktikada. */
export function aiGeneratorEnabled(): boolean {
  return process.env.AI_GENERATOR_ENABLED === 'true';
}

/**
 * Onlayn to'lov (Payme / Click).
 * Hozir o'chirilgan: xizmat butunlay bepul, buyurtma naqd olinadi.
 * Merchant shartnoma bo'lganda PAYMENTS_ENABLED=true qilinadi — kod joyida.
 */
export function paymentsEnabled(): boolean {
  return process.env.PAYMENTS_ENABLED === 'true';
}
