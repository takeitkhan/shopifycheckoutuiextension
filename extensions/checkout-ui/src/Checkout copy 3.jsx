import '@shopify/ui-extensions/preact';
import { render } from 'preact';
import { useAppMetafields } from '@shopify/ui-extensions/checkout/preact';

export default function extension() {
  render(<Extension />, document.body);
}

function Extension() {
  const cartLines = shopify.lines.value; // Use shopify.lines.value for Preact
  const metafields = useAppMetafields({
    type: "variant",
    namespace: "custom",
    key: "variant_custom_retail_price",
  });

  // Helper to extract numeric variant ID from GID
  const getNumericId = (gid) => gid.split("/").pop();

  return (
    <s-stack gap="base">
      <s-heading>GID → Numeric ID Debugging</s-heading>
      {cartLines.map(line => {
        const numericId = getNumericId(line.merchandise.id);

        // Find the metafield for this variant
        const metafieldEntry = metafields.find(
          (entry) => entry.target.id === numericId
        );

        // Build debug output for this line
        const debugOutput = {
          title: line.merchandise.title,
          numericId,
          fullGid: line.merchandise.id,
          matchedMetafield: metafieldEntry,
        };

        return (
          <s-text key={line.id}>
            {JSON.stringify(debugOutput, null, 2)}
          </s-text>
        );
      })}
    </s-stack>
  );
}