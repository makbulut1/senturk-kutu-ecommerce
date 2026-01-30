import { ProductStatus } from "@medusajs/framework/utils";

export const COUNTRIES = ["gb", "de", "dk", "se", "fr", "es", "it"];

export const STORE_CURRENCIES = [
    {
        currency_code: "eur",
        is_default: true,
    },
    {
        currency_code: "usd",
    },
];

export const REGIONS = [
    {
        name: "Europe",
        currency_code: "eur",
        countries: COUNTRIES,
        payment_providers: ["pp_system_default"],
    },
];

export const STOCK_LOCATIONS = [
    {
        name: "European Warehouse",
        address: {
            city: "Copenhagen",
            country_code: "DK",
            address_1: "",
        },
    },
];

export const FULFILLMENT_SETS = [
    {
        name: "European Warehouse delivery",
        type: "shipping",
        service_zones: [
            {
                name: "Europe",
                geo_zones: COUNTRIES.map((country_code) => ({
                    country_code,
                    type: "country",
                })),
            },
        ],
    },
];

export const PRODUCT_CATEGORIES = [
    { name: "Shirts", is_active: true },
    { name: "Sweatshirts", is_active: true },
    { name: "Pants", is_active: true },
    { name: "Merch", is_active: true },
];

export const PRODUCTS = (categoryMap: Record<string, string>, shippingProfileId: string, salesChannelId: string) => [
    {
        title: "Medusa T-Shirt",
        category_ids: [categoryMap["Shirts"]],
        description: "Reimagine the feeling of a classic T-shirt. With our cotton T-shirts, everyday essentials no longer have to be ordinary.",
        handle: "t-shirt",
        weight: 400,
        status: ProductStatus.PUBLISHED,
        shipping_profile_id: shippingProfileId,
        images: [
            { url: "https://medusa-public-images.s3.eu-west-1.amazonaws.com/tee-black-front.png" },
            { url: "https://medusa-public-images.s3.eu-west-1.amazonaws.com/tee-black-back.png" },
            { url: "https://medusa-public-images.s3.eu-west-1.amazonaws.com/tee-white-front.png" },
            { url: "https://medusa-public-images.s3.eu-west-1.amazonaws.com/tee-white-back.png" },
        ],
        options: [
            { title: "Size", values: ["S", "M", "L", "XL"] },
            { title: "Color", values: ["Black", "White"] },
        ],
        variants: [
            ...["S", "M", "L", "XL"].flatMap((size) =>
                ["Black", "White"].map((color) => ({
                    title: `${size} / ${color}`,
                    sku: `SHIRT-${size}-${color.toUpperCase()}`,
                    options: { Size: size, Color: color },
                    prices: [
                        { amount: 10, currency_code: "eur" },
                        { amount: 15, currency_code: "usd" },
                    ],
                }))
            ),
        ],
        sales_channels: [{ id: salesChannelId }],
    },
    {
        title: "Medusa Sweatshirt",
        category_ids: [categoryMap["Sweatshirts"]],
        description: "Reimagine the feeling of a classic sweatshirt. With our cotton sweatshirt, everyday essentials no longer have to be ordinary.",
        handle: "sweatshirt",
        weight: 400,
        status: ProductStatus.PUBLISHED,
        shipping_profile_id: shippingProfileId,
        images: [
            { url: "https://medusa-public-images.s3.eu-west-1.amazonaws.com/sweatshirt-vintage-front.png" },
            { url: "https://medusa-public-images.s3.eu-west-1.amazonaws.com/sweatshirt-vintage-back.png" },
        ],
        options: [{ title: "Size", values: ["S", "M", "L", "XL"] }],
        variants: ["S", "M", "L", "XL"].map((size) => ({
            title: size,
            sku: `SWEATSHIRT-${size}`,
            options: { Size: size },
            prices: [
                { amount: 10, currency_code: "eur" },
                { amount: 15, currency_code: "usd" },
            ],
        })),
        sales_channels: [{ id: salesChannelId }],
    },
    {
        title: "Medusa Sweatpants",
        category_ids: [categoryMap["Pants"]],
        description: "Reimagine the feeling of classic sweatpants. With our cotton sweatpants, everyday essentials no longer have to be ordinary.",
        handle: "sweatpants",
        weight: 400,
        status: ProductStatus.PUBLISHED,
        shipping_profile_id: shippingProfileId,
        images: [
            { url: "https://medusa-public-images.s3.eu-west-1.amazonaws.com/sweatpants-gray-front.png" },
            { url: "https://medusa-public-images.s3.eu-west-1.amazonaws.com/sweatpants-gray-back.png" },
        ],
        options: [{ title: "Size", values: ["S", "M", "L", "XL"] }],
        variants: ["S", "M", "L", "XL"].map((size) => ({
            title: size,
            sku: `SWEATPANTS-${size}`,
            options: { Size: size },
            prices: [
                { amount: 10, currency_code: "eur" },
                { amount: 15, currency_code: "usd" },
            ],
        })),
        sales_channels: [{ id: salesChannelId }],
    },
    {
        title: "Medusa Shorts",
        category_ids: [categoryMap["Merch"]],
        description: "Reimagine the feeling of classic shorts. With our cotton shorts, everyday essentials no longer have to be ordinary.",
        handle: "shorts",
        weight: 400,
        status: ProductStatus.PUBLISHED,
        shipping_profile_id: shippingProfileId,
        images: [
            { url: "https://medusa-public-images.s3.eu-west-1.amazonaws.com/shorts-vintage-front.png" },
            { url: "https://medusa-public-images.s3.eu-west-1.amazonaws.com/shorts-vintage-back.png" },
        ],
        options: [{ title: "Size", values: ["S", "M", "L", "XL"] }],
        variants: ["S", "M", "L", "XL"].map((size) => ({
            title: size,
            sku: `SHORTS-${size}`,
            options: { Size: size },
            prices: [
                { amount: 10, currency_code: "eur" },
                { amount: 15, currency_code: "usd" },
            ],
        })),
        sales_channels: [{ id: salesChannelId }],
    },
];
