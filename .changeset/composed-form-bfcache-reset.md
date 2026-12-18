---
'@graphcommerce/react-hook-form': patch
---

Fix the payment button that keeps loading after the customer goes back from a payment provider. `ComposedForm` resets the button state when the browser restores the page from the back/forward cache.
