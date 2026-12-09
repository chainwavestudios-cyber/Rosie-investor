# InsureIQ native project instructions

This is the user's native InsureIQ application. Read README.md and NATIVE-INTEGRATION-CONTRACT.md before changing runtime behavior.

- Preserve the recovered product's actual screens and workflows.
- Use only the native same-origin API from the browser. Core credentials, provider keys and database access remain server-side.
- Core's verified session determines user, organization, workspace, seat, role and environment. Browser fields never establish authority.
- Keep ordinary CRM data separate from historical encrypted-vault records. Never expose Agency.data_key or treat a new key as legacy recovery.
- Provider operations must report unavailable until the native adapter and verified organization grant exist. Never simulate receipts, screening clearance, successful sends, AI responses, balances or restored records.
- The original backend and legacy project instructions are recovery references inside the verified archive. Do not restore a retired runtime into this deployment.
- Do not commit environment files, tokens, private keys, customer rows or database URLs.
- Run the relevant production build and focused native tests after functional changes. Do not describe the pre-existing broad JavaScript typecheck debt as a passing check.
