/**
 * Your store's products, as your commerce platform returns them. This file stands in for
 * that catalog: the ten lighting products of Void & Oak, Cevoid's demo store.
 *
 * The SKU is all Cevoid needs. It is the reference the ratings request sends, and the key
 * each rating comes back under. A store product ID, variant ID or barcode works the same way.
 */

export interface Product {
  sku: string
  title: string
  brand: string
  description: string
  /** Prices in US dollars. compareAtPrice is the price before a campaign. */
  price: number
  compareAtPrice?: number
  badge?: 'Best seller' | 'New'
  url: string
  image: string
}

export const lighting: Product[] = [
  {
    sku: 'VO-0047-AA',
    title: 'Lykta pendant',
    brand: 'Nivora Lightworks',
    description: 'opal glass, warm brass cap',
    price: 520,
    badge: 'Best seller',
    url: 'https://demo.cevoid.com/void-oak/products/lykta-pendant',
    image: 'https://cevoidcontent.com/images/products/6aba29f1786fe6b3caa8ac8d/6abb8e624d8be251c51ac2b6/6abbc15b2d5de6bcb5c5cd7b/original-f0OSD9U6IcYzBX9dYr0Zs.png'
  },
  {
    sku: 'VO-0055-AA',
    title: 'Fyr table lamp',
    brand: 'Aelvik Lighting',
    description: 'coloured glass canopy, satin-nickel stem',
    price: 390,
    badge: 'Best seller',
    url: 'https://demo.cevoid.com/void-oak/products/fyr-table-lamp',
    image: 'https://cevoidcontent.com/images/products/6aba29f1786fe6b3caa8ac8d/6abb8e624d8be251c51ac2b6/6abbc15b2d5de6bcb5c5cd7d/original-anJQ8FZBSc27eiEho4yXu.png'
  },
  {
    sku: 'VO-0058-AA',
    title: 'Sky portable lamp',
    brand: 'Aelvik Lighting',
    description: 'powder-coated aluminium, rechargeable',
    price: 160,
    compareAtPrice: 195,
    url: 'https://demo.cevoid.com/void-oak/products/sky-portable-lamp',
    image: 'https://cevoidcontent.com/images/products/6aba29f1786fe6b3caa8ac8d/6abb8e624d8be251c51ac2b6/6abbc15b2d5de6bcb5c5cd7e/original-2eQIgdGhJr5g77deydD5m.png'
  },
  {
    sku: 'VO-0049-AA',
    title: 'Skive pendant',
    brand: 'Nivora Lightworks',
    description: 'brushed brass, opal diffuser',
    price: 420,
    compareAtPrice: 520,
    url: 'https://demo.cevoid.com/void-oak/products/skive-pendant',
    image: 'https://cevoidcontent.com/images/products/6aba29f1786fe6b3caa8ac8d/6abb8e624d8be251c51ac2b6/6abbc15a2d5de6bcb5c5cd4b/original-FnUx1tFDiNXRlaIdH_8EV.png'
  },
  {
    sku: 'VO-0048-AA',
    title: 'Måne pendant',
    brand: 'Nivora Lightworks',
    description: 'linen thread over a shallow white frame',
    price: 890,
    url: 'https://demo.cevoid.com/void-oak/products/mane-pendant',
    image: 'https://cevoidcontent.com/images/products/6aba29f1786fe6b3caa8ac8d/6abb8e624d8be251c51ac2b6/6abbc15b2d5de6bcb5c5cd7c/original-yaAiU_WD2SkLrSsVNikDG.png'
  },
  {
    sku: 'VO-0062-AA',
    title: 'Fyr floor lamp',
    brand: 'Aelvik Lighting',
    description: 'coloured glass canopy, satin-nickel stem',
    price: 790,
    url: 'https://demo.cevoid.com/void-oak/products/fyr-floor-lamp',
    image: 'https://cevoidcontent.com/images/products/6aba29f1786fe6b3caa8ac8d/6abb8e624d8be251c51ac2b6/6abbc15b2d5de6bcb5c5cd7f/original-1dlCRd-sfd11_LG1k-zSj.png'
  },
  {
    sku: 'VO-0063-AA',
    title: 'Bue arc floor lamp',
    brand: 'Aelvik Lighting',
    description: 'sweeping metal arc, marble base',
    price: 1300,
    compareAtPrice: 1590,
    url: 'https://demo.cevoid.com/void-oak/products/bue-arc-floor-lamp',
    image: 'https://cevoidcontent.com/images/products/6aba29f1786fe6b3caa8ac8d/6abb8e624d8be251c51ac2b6/6abbc15b2d5de6bcb5c5cd80/original-mj5homQabl43egCURomnJ.png'
  },
  {
    sku: 'VO-0059-AA',
    title: 'Bris table lamp',
    brand: 'Nivora Lightworks',
    description: 'pleated linen, dark steel stem',
    price: 480,
    badge: 'New',
    url: 'https://demo.cevoid.com/void-oak/products/bris-table-lamp',
    image: 'https://cevoidcontent.com/images/products/6aba29f1786fe6b3caa8ac8d/6abb8e624d8be251c51ac2b6/6abbc15a2d5de6bcb5c5cd52/original-gXdoYtXU2Tzdst84M3xe5.png'
  },
  {
    sku: 'VO-0053-AA',
    title: 'Vidde rise-and-fall pendant',
    brand: 'Nivora Lightworks',
    description: 'white aluminium, brass counterweight',
    price: 1150,
    url: 'https://demo.cevoid.com/void-oak/products/vidde-rise-and-fall-pendant',
    image: 'https://cevoidcontent.com/images/products/6aba29f1786fe6b3caa8ac8d/6abb8e624d8be251c51ac2b6/6abbc15a2d5de6bcb5c5cd4c/original-NDnIFzi8AeglZ-g7zYf3T.png'
  },
  {
    sku: 'VO-0066-AA',
    title: 'Lys reading lamp',
    brand: 'Nivora Lightworks',
    description: 'black steel, travertine and brass joints',
    price: 690,
    badge: 'New',
    url: 'https://demo.cevoid.com/void-oak/products/lys-reading-lamp',
    image: 'https://cevoidcontent.com/images/products/6aba29f1786fe6b3caa8ac8d/6abb8e624d8be251c51ac2b6/6abbc15a2d5de6bcb5c5cd58/original-p81AbjUfGIisxZpcltarj.png'
  }
]
