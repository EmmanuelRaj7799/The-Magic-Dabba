export const CONTACT_CONFIG = {
  businessName: 'The Magic Dabba',
  tagline: 'Magic in Every Bite',
  displayPhone: '+91 96663 52299',
  telUri: 'tel:+919666352299',
  whatsappNumber: '919666352299',
  whatsappBaseUrl: 'https://wa.me/919666352299',
  defaultWhatsappMessage:
    'Hi The Magic Dabba! I would like to know more about your delicious homemade sweets, savouries, and podis.',
  heroWhatsappMessage:
    'Hi The Magic Dabba, I would like to place an order.',
  floatingWhatsappMessage:
    'Hi The Magic Dabba! I would like to know more about your products and place an order.',
  bulkOrderWhatsappMessage:
    'Hi The Magic Dabba! I am interested in placing a bulk or corporate gifting order. Please share the available options and pricing.',
} as const;

export function buildWhatsAppUrl(message: string): string {
  return `${CONTACT_CONFIG.whatsappBaseUrl}?text=${encodeURIComponent(message)}`;
}

export function buildProductWhatsAppUrl(params: {
  productName: string;
  packSize?: string | null;
  quantity?: number;
  priceInr?: number | null;
}): string {
  const { productName, packSize, quantity = 1, priceInr } = params;
  const parts: string[] = [
    `Hi ${CONTACT_CONFIG.businessName}! I would like to order ${productName}.`,
  ];
  if (packSize && packSize !== 'Enquire for Pack Sizes') {
    parts.push(`Pack Size: ${packSize}.`);
  }
  if (quantity > 1) {
    parts.push(`Quantity: ${quantity}.`);
  }
  if (typeof priceInr === 'number' && priceInr > 0) {
    parts.push(`Listed Price: ₹${(priceInr * quantity).toLocaleString('en-IN')}.`);
  }
  parts.push('Please confirm the available pack sizes, price, and delivery details.');
  return buildWhatsAppUrl(parts.join(' '));
}

export interface CartWhatsAppItem {
  name: string;
  quantity: number;
  packSize?: string | null;
  priceInr?: number | null;
}

export function buildCartWhatsAppUrl(
  items: CartWhatsAppItem[],
  discountCode?: string | null
): string {
  if (items.length === 0) {
    return buildWhatsAppUrl(CONTACT_CONFIG.defaultWhatsappMessage);
  }

  const lines: string[] = [
    `Hello ${CONTACT_CONFIG.businessName}!`,
    'I would like to place an order.',
    'Items:',
  ];

  let allPriced = true;
  let runningTotal = 0;

  items.forEach((item, index) => {
    const packText =
      item.packSize && item.packSize !== 'Enquire for Pack Sizes'
        ? ` (${item.packSize})`
        : '';
    if (typeof item.priceInr === 'number' && item.priceInr > 0) {
      const lineTotal = item.priceInr * item.quantity;
      runningTotal += lineTotal;
      lines.push(
        `${index + 1}. ${item.name}${packText} - Quantity: ${item.quantity} - ₹${lineTotal.toLocaleString('en-IN')}`
      );
    } else {
      allPriced = false;
      lines.push(`${index + 1}. ${item.name}${packText} - Quantity: ${item.quantity}`);
    }
  });

  if (discountCode?.trim()) {
    lines.push(`Discount Code: ${discountCode.trim()}`);
  }

  if (allPriced && runningTotal > 0) {
    lines.push(`Estimated Subtotal: ₹${runningTotal.toLocaleString('en-IN')}`);
  }

  lines.push('Please confirm the total price, availability, and delivery details.');
  lines.push('Thank you!');

  return buildWhatsAppUrl(lines.join('\n'));
}

export function buildGiftBoxWhatsAppUrl(params: {
  boxDesign: string;
  items: { name: string; category: string; quantity: number; priceInr?: number | null }[];
  personalMessage: string;
  totalPriceInr: number | null;
}): string {
  const lines: string[] = [
    `Hello ${CONTACT_CONFIG.businessName}!`,
    'I would like to enquire about a custom Magic Dabba Gift Box:',
    `Box Design: ${params.boxDesign}`,
    'Selected Contents:',
  ];

  params.items.forEach((item, idx) => {
    const priceSuffix =
      typeof item.priceInr === 'number' && item.priceInr > 0
        ? ` (₹${(item.priceInr * item.quantity).toLocaleString('en-IN')})`
        : '';
    lines.push(`${idx + 1}. ${item.name} (${item.category}) - Qty: ${item.quantity}${priceSuffix}`);
  });

  if (params.personalMessage.trim()) {
    lines.push(`Gift Card Message: "${params.personalMessage.trim()}"`);
  }

  if (typeof params.totalPriceInr === 'number' && params.totalPriceInr > 0) {
    lines.push(`Configured Total: ₹${params.totalPriceInr.toLocaleString('en-IN')}`);
  }

  lines.push('Please share availability, custom packing details, and delivery timeline.');
  return buildWhatsAppUrl(lines.join('\n'));
}
