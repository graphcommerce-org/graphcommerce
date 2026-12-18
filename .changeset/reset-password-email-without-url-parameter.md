---
'@graphcommerce/magento-customer': patch
---

The password reset form accepts an email address when the reset link has no `email` parameter. The reset link of the standard Magento email template has only `token`, so the read-only email field stayed empty and the customer could not save a new password.
