import { EXPRESS } from "./razborExpress";
import { PRODUCTS, type Product } from "./razborProducts";

export type RazborOfferRow = {
  product: Product;
  format: string;
  inside: string;
  delivery: string;
  price: number;
  href: string;
  linkLabel: string;
};

/** Строки таблицы «Сравнение форматов разбора» на /razbor, собранные из PRODUCTS. */
export function buildRazborOfferRows(): RazborOfferRow[] {
  return [
    {
      product: "express",
      format: PRODUCTS.express.short,
      inside: "Главная энергия 2027, ключевая дата, главный риск и 3 практических шага",
      delivery: "Сразу после оплаты по ссылке",
      price: PRODUCTS.express.price,
      href: "#express-oplata",
      linkLabel: "Открыть экспресс",
    },
    {
      product: "razbor",
      format: "Полный личный разбор",
      inside: "Все разделы: числа, квадрат Пифагора, личный год и прогноз на 12 месяцев",
      delivery: "Сразу после оплаты по ссылке",
      price: PRODUCTS.razbor.price,
      href: "#oplata",
      linkLabel: "Открыть полный разбор",
    },
    {
      product: "compat",
      format: PRODUCTS.compat.short,
      inside: "Числа судьбы, образ пары, любовь, быт, споры, общий год и 3 совета",
      delivery: "Сразу после оплаты по ссылке",
      price: PRODUCTS.compat.price,
      href: PRODUCTS.compat.path,
      linkLabel: "Перейти к совместимости",
    },
    {
      product: "pack",
      format: "Пакет разбор + совместимость",
      inside: "Полный личный разбор и разбор совместимости пары в одном заказе",
      delivery: "Две ссылки сразу после оплаты",
      price: PRODUCTS.pack.price,
      href: "#oplata",
      linkLabel: "Выбрать пакет",
    },
    {
      product: "child",
      format: PRODUCTS.child.short,
      inside: "Характер, сильные стороны, как поддержать ребёнка, возраст и квадрат Пифагора",
      delivery: "Сразу после оплаты по ссылке",
      price: PRODUCTS.child.price,
      href: PRODUCTS.child.path,
      linkLabel: "Перейти к детскому разбору",
    },
    {
      product: "cert",
      format: "Подарочный сертификат",
      inside: "Полный личный разбор в подарок — получатель сам вводит дату рождения",
      delivery: "Ссылка на сертификат после оплаты",
      price: PRODUCTS.cert.price,
      href: "#podarok",
      linkLabel: "Оформить в подарок",
    },
  ];
}

export type SchemaOffer = {
  "@type": "Offer";
  name: string;
  price: string;
  priceCurrency: "RUB";
  availability: "https://schema.org/InStock";
  url: string;
};

export type SchemaAggregateOffer = {
  "@type": "AggregateOffer";
  lowPrice: string;
  highPrice: string;
  priceCurrency: "RUB";
  offerCount: number;
  offers: SchemaOffer[];
};

/** JSON-LD AggregateOffer для /razbor (Экспресс-фокус, Полный разбор и Пакет). */
export function buildRazborAggregateOffer(siteUrl: string): SchemaAggregateOffer {
  const base = siteUrl.replace(/\/$/, "");
  const offers: SchemaOffer[] = [
    {
      "@type": "Offer",
      name: PRODUCTS.express.title,
      price: String(EXPRESS.price),
      priceCurrency: "RUB",
      availability: "https://schema.org/InStock",
      url: `${base}${PRODUCTS.express.path}#express-oplata`,
    },
    {
      "@type": "Offer",
      name: PRODUCTS.razbor.title,
      price: String(PRODUCTS.razbor.price),
      priceCurrency: "RUB",
      availability: "https://schema.org/InStock",
      url: `${base}${PRODUCTS.razbor.path}#oplata`,
    },
    {
      "@type": "Offer",
      name: PRODUCTS.pack.title,
      price: String(PRODUCTS.pack.price),
      priceCurrency: "RUB",
      availability: "https://schema.org/InStock",
      url: `${base}${PRODUCTS.pack.path}#oplata`,
    },
  ];

  return {
    "@type": "AggregateOffer",
    lowPrice: String(EXPRESS.price),
    highPrice: String(PRODUCTS.pack.price),
    priceCurrency: "RUB",
    offerCount: offers.length,
    offers,
  };
}
