# Magento Payment Adyen

Integrates the [Adyen Magento module](https://github.com/Adyen/adyen-magento2)
with GraphCommerce.

## Requirements

- Adyen Magento module 10.0.0 or later

## Installation

1. Find the version of `@graphcommerce/magento-cart-payment-method` in your
   `package.json`.
2. `yarn add @graphcommerce/magento-payment-adyen@1.2.3` (replace 1.2.3 with the
   version of step 1)
3. Configure the Adyen module in the Magento admin.
4. Stores -> Configuration -> Sales -> Payment Methods -> Adyen Payment methods
   -> Headless integration -> Payment Origin URL: `https://www.yourdomain.com`

The plugin [`AddAdyenMethods`](plugins/AddAdyenMethods.tsx) registers the
payment methods in the checkout.

## Supported payment methods

The package supports each Adyen payment method that redirects the customer to a
payment page, such as iDEAL, Bancontact and Klarna. The storefront sends the
return URL to Magento: `/checkout/payment` of the current storefront.

The checkout shows these methods as disabled:

- `adyen_cc`, `adyen_oneclick` and each `_vault` method: cards and stored
  payment details
- `adyen_giftcard`
- `adyen_pos_cloud`

A method that needs a form or a wallet in the browser, such as Apple Pay, Google
Pay, PayPal or SEPA Direct Debit, returns an error when the customer places the
order. Disable these methods in the Adyen Customer Area.
