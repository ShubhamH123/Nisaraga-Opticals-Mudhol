// lib/shopify.js
const domain = process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN;
const storefrontAccessToken = process.env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN;
const endpoint = `https://${domain}/api/2024-01/graphql.json`;

export async function shopifyFetch({ query, variables = {} }) {
  try {
    const result = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Storefront-Access-Token': storefrontAccessToken,
      },
      body: JSON.stringify({ query, variables }),
      next: { revalidate: 60 },
    });
    return await result.json();
  } catch (error) {
    console.error('Error fetching from Shopify:', error);
    return null;
  }
}

export async function getProducts() {
  const query = `
    query getProducts {
      products(first: 20) {
        edges {
          node {
            id
            title
            handle
            vendor
            description
            images(first: 1) { edges { node { url } } }
            variants(first: 1) { edges { node { id price { amount } } } }
          }
        }
      }
    }
  `;
  const res = await shopifyFetch({ query });
  return res?.data?.products?.edges || [];
}

export async function getProduct(handle) {
  const query = `
    query getProduct($handle: String!) {
      product(handle: $handle) {
        id
        title
        handle
        vendor
        description
        images(first: 1) { edges { node { url } } }
        variants(first: 1) { edges { node { id price { amount } } } }
      }
    }
  `;
  const res = await shopifyFetch({ query, variables: { handle } });
  return res?.data?.product;
}

export async function createCart() {
  const query = `
    mutation cartCreate {
      cartCreate {
        cart { id checkoutUrl }
      }
    }
  `;
  const res = await shopifyFetch({ query });
  return res?.data?.cartCreate?.cart;
}

export async function addToCart(cartId, variantId, quantity, prescriptionData) {
  const query = `
    mutation cartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) {
      cartLinesAdd(cartId: $cartId, lines: $lines) {
        cart { id checkoutUrl }
        userErrors { field message }
      }
    }
  `;

  const variables = {
    cartId: cartId,
    lines: [
      {
        merchandiseId: variantId,
        quantity: quantity,
        attributes: [
          { key: "Lens_Type", value: prescriptionData.lensName },
          { key: "Lens_Price", value: prescriptionData.lensPrice.toString() },
          { key: "Right_Eye_SPH", value: prescriptionData.sph || "0.00" },
          { key: "Right_Eye_CYL", value: prescriptionData.cyl || "0.00" },
          { key: "Right_Eye_AXIS", value: prescriptionData.axis || "0" },
          { key: "Prescription_Type", value: "Manual Entry" }
        ]
      }
    ]
  };

  const res = await shopifyFetch({ query, variables });
  return res?.data?.cartLinesAdd?.cart;
}