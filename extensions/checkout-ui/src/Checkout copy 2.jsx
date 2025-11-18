import '@shopify/ui-extensions/preact';
import { render } from 'preact';
import { usePurchasingCompany, useDiscountCodes } from '@shopify/ui-extensions/checkout/preact';

export default function () {
  render(<Extension />, document.body);
}

function Extension() {
  const purchasingCompany = usePurchasingCompany();
  const discountCodes = useDiscountCodes();  
  // Check if this is a B2B checkout
  //const isB2B = shopify.purchasingCompany?.value != null;

  // if (!isB2B) {
  //   // Not a B2B customer, render nothing
  //   return null;
  // }

  const debugOutput = [
    purchasingCompany,
    discountCodes
  ];

  // B2B customer: show the banner
  return (
    <s-banner tone="info">
      {JSON.stringify(debugOutput, null, 2)}
      Your trade discount has been applied.
    </s-banner>
  );
}