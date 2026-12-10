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
5. For a card, SEPA Direct Debit or a wallet:
   [configure the client key](#client-key).

The plugin [`AddAdyenMethods`](plugins/AddAdyenMethods.tsx) registers the
payment methods in the checkout.

## Supported payment methods

### Cards, Bancontact, SEPA Direct Debit and wallets

`adyen_cc`, `adyen_bcmc`, `adyen_sepadirectdebit`, `adyen_applepay`,
`adyen_googlepay` and `adyen_paypal` show a component of
[`@adyen/adyen-web`](https://github.com/Adyen/adyen-web) on the payment page.
[`AdyenComponentPaymentOptionsAndPlaceOrder`](components/AdyenComponentPaymentOptionsAndPlaceOrder/AdyenComponentPaymentOptionsAndPlaceOrder.tsx)
reads the client key, the environment and the holder name settings from the
Adyen configuration in Magento. The merchant ids of the wallets and the amount
of the payment come from the `adyenPaymentMethods` query of Magento.

#### Client key

The component loads only with the
[client key](https://docs.adyen.com/development-resources/client-side-authentication/)
of Adyen, and only on a domain that the client key allows.

1. Magento admin -> Stores -> Configuration -> Sales -> Payment Methods -> Adyen
   Payments -> Initial Setup. With `Configuration Mode` on automatic, Magento
   reads the client key from Adyen. With `Configuration Mode` on manual, fill in
   `Test Client key` or `Client key for Live environment`.
2. Adyen Customer Area -> Developers -> API credentials -> your credential ->
   Client settings -> Allowed origins: add `https://www.yourdomain.com`. For
   local development, add `http://localhost:3000` to the test credential.

#### 3D Secure and wallets

The component handles 3D Secure on the payment page with the result codes
`IdentifyShopper` and `ChallengeShopper`. When the bank of the customer needs
its own page, the storefront sends the customer to that page.

- **Apple Pay:** the checkout shows `adyen_applepay` on an HTTPS page in a
  browser with Apple Pay. Register the domain of the storefront for Apple Pay in
  the Adyen Customer Area. The pay button of the checkout opens the Apple Pay
  sheet.
- **Google Pay:** the pay button of the checkout opens the Google Pay sheet.
- **PayPal:** the payment method shows the buttons of PayPal, and the checkout
  hides its pay button below the order summary. The component uses the `capture`
  intent, because Magento does not return the intent of the Adyen configuration.

### Redirect methods

`adyen_ideal`, `adyen_klarna`, `adyen_klarna_paynow` and `adyen_klarna_account`
send the customer to a payment page. The storefront sends the return URL to
Magento: `/checkout/payment` of the current storefront.

To use a different Adyen method that redirects the customer, pass
[`adyenRedirect`](index.ts) for its code to `PaymentMethodContextProvider` on
the payment page:

```tsx
import { adyenRedirect } from '@graphcommerce/magento-payment-adyen'

<PaymentMethodContextProvider modules={{ adyen_twint: adyenRedirect }}>
```

### Other methods

The checkout shows each other Adyen method as disabled.

Magento returns only the methods that are active in the Adyen account, so a
method that is disabled there is not in the checkout.

The checkout hides each `_vault` method, the stored payment details of a
customer, because a merchant cannot disable it in Adyen separately from its
payment method.

## Known issues

- A customer who comes back from the payment page in a browser without the cart
  sees an empty cart page. Magento confirms the order by email.
- With the `Klarna_Kp` module of Magento active, the checkout shows
  `adyen_klarna` and Magento does not return `adyen_klarna_paynow` and
  `adyen_klarna_account`. `Klarna_Kp` takes each payment method code that
  contains `klarna_`. The payment page of Klarna offers pay now, pay later and
  pay in parts for `adyen_klarna`.
