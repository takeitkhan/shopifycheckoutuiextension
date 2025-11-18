import '@shopify/ui-extensions/preact';
import { render } from 'preact';
import { useAppMetafields, useCartLines } from '@shopify/ui-extensions/checkout/preact';

export default function extension() {
  render(<Extension />, document.body);
}

function Extension() {
  const cartLines = useCartLines();

  const metafields = useAppMetafields({
    type: "variant",
    namespace: "custom",
    key: "variant_custom_retail_price",
  });

  // Extract numeric variant ID from GID
  const getNumericId = (gid) => gid.split("/").pop();

  // Build debug output
  const debugOutput = {
    cartLineGIDs: cartLines?.map(line => ({
      title: line.merchandise.title,
      numericId: getNumericId(line.merchandise.id),
      fullGid: line.merchandise.id
    })),
    metafields: metafields
  };

  return (
    <s-stack gap="base">
      <s-heading>GID → Numeric ID Debugging</s-heading>

      <s-text>
        {JSON.stringify(debugOutput, null, 2)}
      </s-text>
    </s-stack>
  );
}
