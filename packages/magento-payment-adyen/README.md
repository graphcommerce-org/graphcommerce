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
5. Adyen Customer Area -> Developers -> API credentials -> your credential ->
   Client settings -> Allowed origins: add `https://www.yourdomain.com`. The
   forms on the payment page use the client key of this credential.

The plugin [`AddAdyenMethods`](plugins/AddAdyenMethods.tsx) registers the
payment methods in the checkout.

## Supported payment methods

### Cards and SEPA Direct Debit

`adyen_cc` and `adyen_sepadirectdebit` show a form of
[`@adyen/adyen-web`](https://github.com/Adyen/adyen-web) on the payment page.
[`AdyenFormPaymentOptionsAndPlaceOrder`](components/AdyenFormPaymentOptionsAndPlaceOrder/AdyenFormPaymentOptionsAndPlaceOrder.tsx)
reads the client key, the environment and the holder name settings from the
Adyen configuration in Magento.

The card form handles 3D Secure on the payment page with the result codes
`IdentifyShopper` and `ChallengeShopper`. When the bank of the customer needs
its own page, the storefront sends the customer to that page.

### Redirect methods

The package supports each Adyen payment method that redirects the customer to a
payment page, such as iDEAL, Bancontact and Klarna. The storefront sends the
return URL to Magento: `/checkout/payment` of the current storefront.

### Other methods

The checkout shows these methods as disabled:

- `adyen_applepay`, `adyen_googlepay`, `adyen_paypal` and `adyen_amazonpay`:
  wallets
- `adyen_oneclick` and each `_vault` method: stored payment details
- `adyen_giftcard`
- `adyen_pos_cloud`
