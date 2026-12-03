# JollyRx – Zoho Creator + Zoho Commerce prototype starter

This package is a **deployment-ready starter**, not a live Zoho deployment. It includes:
- Three fictional plants and masked public formulations.
- Zoho Creator form definitions and Deluge examples.
- A Zoho Commerce custom section and CSS for a quote-only catalogue.
- A small Node/Express proxy that accepts RFQs and writes them to Zoho Creator.
- An offline storefront demo so the flow can be rehearsed before connecting Zoho.

## Important security design
1. Real plant names, addresses, and licence numbers stay in Creator's private `Plant_Vault` form.
2. Commerce receives only `Node_ID`, `Dosage_Form`, `Certification`, `MOQ`, and `Molecule` (Molecule is included as the requested public spec).
3. The browser never receives a Zoho OAuth token. RFQs go through the proxy; the proxy validates the Node ID and submits to Creator.
4. Use fictional data only. Do not upload actual manufacturing partner details or regulatory documents to this assessment prototype.
5. This is a technical demo, not a validated pharmaceutical supplier qualification or regulatory system.

## 1. Zoho Creator setup
Create a Creator app named `JollyRx_Internal_Vault` with these forms (use the exact field link names):

### Form: Plant_Vault (private; admins only)
| Field label | Link name | Type |
|---|---|---|
| Real Plant Name | Real_Plant_Name | Single line |
| Factory Address | Factory_Address | Multi line |
| License No. | License_No | Single line |
| Masked Node ID | Node_ID | Single line; unique |
| Molecule | Molecule | Single line |
| Dosage Form | Dosage_Form | Dropdown |
| Certification | Certification | Dropdown |
| MOQ | MOQ | Number |

### Form: RFQ_Inquiries
| Field label | Link name | Type |
|---|---|---|
| Buyer Name | Buyer_Name | Single line |
| Email | Buyer_Email | Email |
| Target Quantity | Target_Quantity | Number |
| Masked Node ID | Node_ID | Single line |
| Molecule | Molecule | Single line |
| Status | RFQ_Status | Dropdown (New, Contacted, Closed) |

Import `creator/fictional_seed_data.csv` into `Plant_Vault`. Keep this form and its report private to admins. Do not publish the private vault.

Create a separate public-safe report/form or static JSON export containing only the public fields. Do not expose `Plant_Vault` directly to anonymous users.

### Deluge example
`creator/rfq_on_success.deluge` is an optional Creator-side workflow example for a Creator-hosted RFQ form. For the Commerce flow, the proxy writes to the `RFQ_Inquiries` form through the Creator Add Records API.

## 2. Integration proxy
```bash
cd integration-proxy
npm install
cp .env.example .env
# Fill the Zoho OAuth/API values in .env
npm start
```
Create a Zoho OAuth connection with the required Creator add-record scope (for example `ZohoCreator.form.CREATE`) and use an access token with appropriate permissions. Exact OAuth scopes, API domain, account owner, app link name, and form link name depend on your Zoho data centre and app setup.

Set `ZOHO_CREATOR_API_BASE` to your regional API base, e.g. `https://www.zohoapis.com` for US DC; use the correct domain for your account. Set `ZOHO_CREATOR_OWNER`, `ZOHO_CREATOR_APP`, `ZOHO_CREATOR_FORM`, and `ZOHO_ACCESS_TOKEN`. For production, replace the short-lived access token handling with a secure OAuth refresh-token flow or a Zoho connection/server-side integration. Never commit `.env`.

The proxy validates:
- Buyer name and email format
- Positive integer target quantity
- Node ID against an allow-list
- The Node ID-to-molecule mapping

## 3. Zoho Commerce setup
1. Create a Zoho Commerce trial store and choose a theme.
2. Create three catalogue items with names equal to their Masked Node IDs. Do not put real plant names, addresses, or licence numbers in product names, descriptions, SKUs, image alt text, metadata, SEO fields, or page source.
3. Keep product pricing disabled/hidden where the Commerce plan/theme supports it. The included CSS hides common price/cart selectors as a visual layer only; verify the actual theme markup and disable checkout/cart in Commerce settings too.
4. In Storefront > Customize, use the theme editor to add the Liquid custom section from `commerce/jollyrx-rfq-section.liquid`, or add the HTML/JS via the appropriate code snippet/theme area for your selected theme.
5. Set `data-rfq-endpoint` to your deployed proxy URL, e.g. `https://YOUR-DOMAIN.example/api/rfq`.
6. Publish the theme. Test a submission and confirm it appears in Creator `RFQ_Inquiries`.

Zoho Commerce theme markup and selector names vary by theme. The CSS selectors in this starter are defensive examples and must be checked against the chosen theme. Hiding buttons with CSS is not a security control; also disable checkout/cart and ensure no public product data contains confidential fields.

## 4. Local demo
Open `demo/index.html` in a browser. The demo shows only public-safe data and has a working RFQ popup. It stores demo inquiries in browser localStorage; it does **not** send to Zoho until the Commerce section is connected to the deployed proxy.

## 5. Acceptance checklist
- [ ] Three fictional plant records exist in private Creator `Plant_Vault`.
- [ ] Public catalogue contains only masked ID, molecule, dosage form, certification, and MOQ.
- [ ] Search page source, product details, SEO metadata, and mobile layout for leaked confidential fields.
- [ ] Retail price and Add to Cart are disabled in Commerce settings and absent in rendered theme.
- [ ] RFQ form requires buyer name, valid email, positive target quantity, and a selected node.
- [ ] A submitted RFQ appears in Creator with the correct Node ID.
- [ ] Invalid Node IDs and invalid quantities are rejected by the proxy.
- [ ] No OAuth token is present in browser source or Git history.

## Official references
- Zoho Commerce storefront settings / code snippets: https://www.zoho.com/commerce/help/storefront-settings/
- Zoho Commerce storefront customization and theme editor: https://www.zoho.com/commerce/help/storefront/
- Zoho Commerce custom Liquid section: https://www.zoho.com/commerce/help/theme-editor/custom-code/
- Zoho Creator Add Records API v2.1: https://www.zoho.com/creator/help/api/v2.1/add-records.html
- Zoho Deluge `insert into`: https://www.zoho.com/deluge/help/data-access/add-record.html
