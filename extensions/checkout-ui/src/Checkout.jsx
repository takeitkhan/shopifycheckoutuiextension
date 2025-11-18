import '@shopify/ui-extensions/preact';
import { render } from 'preact';
import {
  useCartLineTarget,
  useApi,
  usePurchasingCompany
} from '@shopify/ui-extensions/checkout/preact';
import { useMemo, useState } from 'preact/hooks';

const SKU_QUERY = `
  query GetVariantData($id: ID!) {
    node(id: $id) {
      ... on ProductVariant {
        sku
        id
        title
        price {
          amount
          currencyCode
        }
        compareAtPrice {
          amount
          currencyCode
        }
        metafield(namespace: "custom", key: "variant_custom_retail_price") {
          id
          value
          type
        }
      }
    }
  }
`;

export default function extension() {
  render(<Extension />, document.body);
}

function Extension() {
  const purchasingCompany = usePurchasingCompany();
  const cartLine = useCartLineTarget();
  const { query } = useApi();
  const [sku, setSku] = useState(null);
  const [price, setPrice] = useState(null); // <--- Initialize to null/empty  
  const [loading, setLoading] = useState(false);


  const formatGBP = (value) =>
    new Intl.NumberFormat("en-GB", {
      style: "currency",
      currency: "GBP"
    }).format(parseFloat(value));

  if (!cartLine) {
    return <s-text>No cart line context available.</s-text>;
  }

  useMemo(() => {
    setLoading(true);
    const variantId = cartLine.merchandise.id;

    query(SKU_QUERY, { variables: { id: variantId } })
      .then((result) => {
        const variantNode = result?.data?.node;
        setSku(variantNode?.sku || '');
        const metafieldPrice = variantNode?.metafield?.value;
        const shopifyPrice = variantNode?.price?.amount;
        const shopifyCompareAtPrice = variantNode?.compareAtPrice?.amount;


        // Fallback: metafield → Shopify price → nothing
        setPrice(metafieldPrice || shopifyCompareAtPrice || shopifyPrice || '');       


        setLoading(false);
      })
      .catch((error) => {
        console.error('Error fetching variant data:', error);
        setSku('');
        setPrice(''); // <--- Use '' for blank on error
        setLoading(false);
      });
  }, [cartLine.merchandise.id]);


  if (loading) {
    return <s-text>Loading extra data...</s-text>;
  }

  return (
    <s-stack gap="base">
      {purchasingCompany && price && (
        <s-text>
          <s-text type="small" tone="critical" color="subdued" accessibilityVisibility="hidden">
            (RRP: {formatGBP(price)}/ea)
          </s-text>
        </s-text>
      )}
    </s-stack>
  );
}