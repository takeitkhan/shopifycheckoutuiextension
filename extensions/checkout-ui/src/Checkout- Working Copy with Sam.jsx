import '@shopify/ui-extensions/preact';
import { render } from 'preact';
import {
  useCartLineTarget,
  useApi
} from '@shopify/ui-extensions/checkout/preact';
import { useMemo, useState } from 'preact/hooks';

const SKU_QUERY = `
  query GetVariantData($id: ID!) {
    node(id: $id) {
      ... on ProductVariant {
        sku
        id
        title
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
  const cartLine = useCartLineTarget();
  const { query } = useApi();
  const [sku, setSku] = useState(null);
  const [price, setPrice] = useState(null); // <--- Initialize to null/empty
  const [loading, setLoading] = useState(false);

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
        setPrice(variantNode?.metafield?.value || ''); // <--- Use '' for blank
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
      {/* <s-text>
        <s-text emphasis="bold">Variant ID:</s-text> {cartLine.merchandise.id}
      </s-text>
      <s-text>
        <s-text emphasis="bold">Fetched SKU:</s-text> {sku}
      </s-text> */}
      {price && (
        <s-text>
          <s-text emphasis="bold">RRP: </s-text>
          <s-text textDecoration="line-through" color="subdued">
            {price}
          </s-text>
        </s-text>
      )}
    </s-stack>
  );
}