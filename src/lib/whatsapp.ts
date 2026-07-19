import { SITE } from '../site.config';

export function mensagemPedido(pedido: {
  titulo: string;
  tamanho?: string;
  cor?: string;
  preco: string;
}): string {
  const detalhes = [pedido.tamanho, pedido.cor].filter(Boolean).join(', ');
  const sufixo = detalhes ? ` (${detalhes})` : '';
  return `Olá! Tenho interesse na peça ${pedido.titulo}${sufixo} por ${pedido.preco}. Ela está disponível?`;
}

export function linkWhatsApp(mensagem: string): string {
  return `https://wa.me/${SITE.whatsappNumero}?text=${encodeURIComponent(mensagem)}`;
}
